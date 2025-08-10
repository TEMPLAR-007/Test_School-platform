import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { Question } from "../models/Question";
import { User } from "../models/User";
import { ExamAttempt } from "../models/ExamAttempt";
import { COMPETENCIES, LEVELS } from "../constants/levels";
import mongoose from "mongoose";

// Question Management
export async function getQuestions(req: Request, res: Response) {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const competency = req.query.competency as string;
        const level = req.query.level as string;
        const search = req.query.search as string;

        const filter: any = {};
        if (competency) filter.competency = competency;
        if (level) filter.level = level;
        if (search) {
            filter.$or = [
                { text: { $regex: search, $options: 'i' } },
                { competency: { $regex: search, $options: 'i' } }
            ];
        }

        const skip = (page - 1) * limit;
        const questions = await Question.find(filter)
            .sort({ competency: 1, level: 1, createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Question.countDocuments(filter);
        const totalPages = Math.ceil(total / limit);

        return res.status(StatusCodes.OK).json({
            questions,
            pagination: {
                page,
                limit,
                total,
                totalPages,
                hasNext: page < totalPages,
                hasPrev: page > 1
            }
        });
    } catch (error) {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ 
            message: "Failed to fetch questions", 
            error: error instanceof Error ? error.message : "Unknown error" 
        });
    }
}

export async function createQuestion(req: Request, res: Response) {
    try {
        const { competency, level, text, options, correctOptionId } = req.body;

        // Validate competency and level
        if (!COMPETENCIES.includes(competency)) {
            return res.status(StatusCodes.BAD_REQUEST).json({ 
                message: "Invalid competency" 
            });
        }

        if (!LEVELS.includes(level)) {
            return res.status(StatusCodes.BAD_REQUEST).json({ 
                message: "Invalid level" 
            });
        }

        // Validate options
        if (!Array.isArray(options) || options.length < 2) {
            return res.status(StatusCodes.BAD_REQUEST).json({ 
                message: "At least 2 options are required" 
            });
        }

        // Validate correct option exists
        const correctOption = options.find(opt => opt.id === correctOptionId);
        if (!correctOption) {
            return res.status(StatusCodes.BAD_REQUEST).json({ 
                message: "Correct option ID must match one of the provided options" 
            });
        }

        const question = await Question.create({
            competency,
            level,
            text,
            options,
            correctOptionId
        });

        return res.status(StatusCodes.CREATED).json({ question });
    } catch (error) {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ 
            message: "Failed to create question", 
            error: error instanceof Error ? error.message : "Unknown error" 
        });
    }
}

export async function updateQuestion(req: Request, res: Response) {
    try {
        const { id } = req.params;
        const { competency, level, text, options, correctOptionId } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(StatusCodes.BAD_REQUEST).json({ 
                message: "Invalid question ID" 
            });
        }

        // Validate competency and level if provided
        if (competency && !COMPETENCIES.includes(competency)) {
            return res.status(StatusCodes.BAD_REQUEST).json({ 
                message: "Invalid competency" 
            });
        }

        if (level && !LEVELS.includes(level)) {
            return res.status(StatusCodes.BAD_REQUEST).json({ 
                message: "Invalid level" 
            });
        }

        // Validate options if provided
        if (options) {
            if (!Array.isArray(options) || options.length < 2) {
                return res.status(StatusCodes.BAD_REQUEST).json({ 
                    message: "At least 2 options are required" 
                });
            }

            if (correctOptionId) {
                const correctOption = options.find(opt => opt.id === correctOptionId);
                if (!correctOption) {
                    return res.status(StatusCodes.BAD_REQUEST).json({ 
                        message: "Correct option ID must match one of the provided options" 
                    });
                }
            }
        }

        const question = await Question.findByIdAndUpdate(
            id,
            { competency, level, text, options, correctOptionId },
            { new: true, runValidators: true }
        );

        if (!question) {
            return res.status(StatusCodes.NOT_FOUND).json({ 
                message: "Question not found" 
            });
        }

        return res.status(StatusCodes.OK).json({ question });
    } catch (error) {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ 
            message: "Failed to update question", 
            error: error instanceof Error ? error.message : "Unknown error" 
        });
    }
}

export async function deleteQuestion(req: Request, res: Response) {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(StatusCodes.BAD_REQUEST).json({ 
                message: "Invalid question ID" 
            });
        }

        // Check if question is used in any active attempts
        const activeAttempts = await ExamAttempt.countDocuments({
            "questions.questionId": id,
            status: "IN_PROGRESS"
        });

        if (activeAttempts > 0) {
            return res.status(StatusCodes.CONFLICT).json({ 
                message: "Cannot delete question that is part of active exam attempts" 
            });
        }

        const question = await Question.findByIdAndDelete(id);

        if (!question) {
            return res.status(StatusCodes.NOT_FOUND).json({ 
                message: "Question not found" 
            });
        }

        return res.status(StatusCodes.OK).json({ 
            message: "Question deleted successfully" 
        });
    } catch (error) {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ 
            message: "Failed to delete question", 
            error: error instanceof Error ? error.message : "Unknown error" 
        });
    }
}

// Analytics and Statistics
export async function getQuestionStats(req: Request, res: Response) {
    try {
        const totalQuestions = await Question.countDocuments();
        
        // Questions by competency
        const questionsByCompetency = await Question.aggregate([
            {
                $group: {
                    _id: "$competency",
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // Questions by level
        const questionsByLevel = await Question.aggregate([
            {
                $group: {
                    _id: "$level",
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // Missing combinations (competency + level that have no questions)
        const existingCombinations = await Question.distinct("competency").then(async (competencies) => {
            const combinations = [];
            for (const comp of competencies) {
                const levels = await Question.distinct("level", { competency: comp });
                for (const level of levels) {
                    combinations.push(`${comp}-${level}`);
                }
            }
            return combinations;
        });

        const allCombinations = COMPETENCIES.flatMap(comp => 
            LEVELS.map(level => `${comp}-${level}`)
        );
        const missingCombinations = allCombinations.filter(combo => 
            !existingCombinations.includes(combo)
        );

        return res.status(StatusCodes.OK).json({
            totalQuestions,
            targetQuestions: COMPETENCIES.length * LEVELS.length, // 132
            questionsByCompetency,
            questionsByLevel,
            missingCombinations: missingCombinations.slice(0, 20), // Limit for response size
            completionPercentage: Math.round((totalQuestions / (COMPETENCIES.length * LEVELS.length)) * 100)
        });
    } catch (error) {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ 
            message: "Failed to fetch question statistics", 
            error: error instanceof Error ? error.message : "Unknown error" 
        });
    }
}

// User Management
export async function getUsers(req: Request, res: Response) {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const role = req.query.role as string;
        const search = req.query.search as string;

        const filter: any = {};
        if (role) filter.role = role;
        if (search) {
            filter.email = { $regex: search, $options: 'i' };
        }

        const skip = (page - 1) * limit;
        const users = await User.find(filter)
            .select('-passwordHash') // Exclude password hash
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await User.countDocuments(filter);
        const totalPages = Math.ceil(total / limit);

        return res.status(StatusCodes.OK).json({
            users,
            pagination: {
                page,
                limit,
                total,
                totalPages,
                hasNext: page < totalPages,
                hasPrev: page > 1
            }
        });
    } catch (error) {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ 
            message: "Failed to fetch users", 
            error: error instanceof Error ? error.message : "Unknown error" 
        });
    }
}

export async function getUserStats(req: Request, res: Response) {
    try {
        const totalUsers = await User.countDocuments();
        const usersByRole = await User.aggregate([
            {
                $group: {
                    _id: "$role",
                    count: { $sum: 1 }
                }
            }
        ]);

        const verifiedUsers = await User.countDocuments({ isEmailVerified: true });
        const recentUsers = await User.countDocuments({
            createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
        });

        return res.status(StatusCodes.OK).json({
            totalUsers,
            usersByRole,
            verifiedUsers,
            unverifiedUsers: totalUsers - verifiedUsers,
            recentUsers
        });
    } catch (error) {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ 
            message: "Failed to fetch user statistics", 
            error: error instanceof Error ? error.message : "Unknown error" 
        });
    }
}

// Exam Analytics
export async function getExamStats(req: Request, res: Response) {
    try {
        const totalAttempts = await ExamAttempt.countDocuments();
        const completedAttempts = await ExamAttempt.countDocuments({ 
            status: { $in: ["COMPLETED", "AUTO_SUBMITTED"] } 
        });
        const activeAttempts = await ExamAttempt.countDocuments({ status: "IN_PROGRESS" });

        // Attempts by step
        const attemptsByStep = await ExamAttempt.aggregate([
            {
                $group: {
                    _id: "$step",
                    count: { $sum: 1 },
                    avgScore: { $avg: "$scorePercent" }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // Certification levels achieved
        const certificationLevels = await ExamAttempt.aggregate([
            {
                $match: {
                    certifiedLevelAtThisStep: { $ne: null }
                }
            },
            {
                $group: {
                    _id: "$certifiedLevelAtThisStep",
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        return res.status(StatusCodes.OK).json({
            totalAttempts,
            completedAttempts,
            activeAttempts,
            attemptsByStep,
            certificationLevels,
            completionRate: totalAttempts > 0 ? Math.round((completedAttempts / totalAttempts) * 100) : 0
        });
    } catch (error) {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ 
            message: "Failed to fetch exam statistics", 
            error: error instanceof Error ? error.message : "Unknown error" 
        });
    }
}
// Settings Management
export async function getSettings(req: Request, res: Response) {
    try {
        const { key } = req.params;
        const { Settings } = await import("../models/Settings");
        
        const setting = await Settings.findOne({ key });
        
        if (!setting) {
            // Return default values for known settings
            const defaults: Record<string, any> = {
                'timer.minutesPerQuestion': 1,
                'exam.questionsPerStep': 44
            };
            
            return res.status(StatusCodes.OK).json({
                key,
                value: defaults[key] || null
            });
        }

        return res.status(StatusCodes.OK).json({
            key: setting.key,
            value: setting.value,
            updatedAt: setting.updatedAt
        });
    } catch (error) {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ 
            message: "Failed to get setting", 
            error: error instanceof Error ? error.message : "Unknown error" 
        });
    }
}

export async function updateSettings(req: Request, res: Response) {
    try {
        const { key } = req.params;
        const { value } = req.body;
        const userId = req.user!.userId;
        const { Settings } = await import("../models/Settings");

        const setting = await Settings.findOneAndUpdate(
            { key },
            { value, updatedBy: new mongoose.Types.ObjectId(userId) },
            { upsert: true, new: true }
        );

        return res.status(StatusCodes.OK).json({
            key: setting.key,
            value: setting.value,
            updatedAt: setting.updatedAt
        });
    } catch (error) {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ 
            message: "Failed to update setting", 
            error: error instanceof Error ? error.message : "Unknown error" 
        });
    }
}
// User Attempts Management
export async function getUserAttempts(req: Request, res: Response) {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;

        const skip = (page - 1) * limit;
        
        // Get attempts with user email populated
        const attempts = await ExamAttempt.aggregate([
            {
                $lookup: {
                    from: "users",
                    localField: "userId",
                    foreignField: "_id",
                    as: "user"
                }
            },
            {
                $unwind: "$user"
            },
            {
                $project: {
                    userId: 1,
                    userEmail: "$user.email",
                    step: 1,
                    status: 1,
                    scorePercent: 1,
                    certifiedLevelAtThisStep: 1,
                    startedAt: 1,
                    submittedAt: 1
                }
            },
            {
                $sort: { startedAt: -1 }
            },
            {
                $skip: skip
            },
            {
                $limit: limit
            }
        ]);

        const total = await ExamAttempt.countDocuments();
        const totalPages = Math.ceil(total / limit);

        return res.status(StatusCodes.OK).json({
            attempts,
            pagination: {
                page,
                limit,
                total,
                totalPages,
                hasNext: page < totalPages,
                hasPrev: page > 1
            }
        });
    } catch (error) {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ 
            message: "Failed to fetch user attempts", 
            error: error instanceof Error ? error.message : "Unknown error" 
        });
    }
}