import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { ExamAttempt } from "../models/ExamAttempt";
import { Certificate } from "../models/Certificate";
import PDFDocument from "pdfkit";
import { sendMail } from "../utils/mailer";
import { User } from "../models/User";

const LEVEL_ORDER = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;

function pickHighestLevel(levels: Array<"A1" | "A2" | "B1" | "B2" | "C1" | "C2">): "A1" | "A2" | "B1" | "B2" | "C1" | "C2" {
    let bestIdx = -1;
    for (const l of levels) {
        const idx = LEVEL_ORDER.indexOf(l);
        if (idx > bestIdx) bestIdx = idx;
    }
    return LEVEL_ORDER[Math.max(0, bestIdx)];
}

export async function issueCertificate(req: Request, res: Response) {
    const userId = req.user!.userId;
    const user = await User.findById(userId);
    if (!user) return res.status(StatusCodes.NOT_FOUND).json({ message: "User not found" });

    const attempts = await ExamAttempt.find({ userId: user._id, status: { $in: ["COMPLETED", "AUTO_SUBMITTED"] } });
    const achieved: Array<"A1" | "A2" | "B1" | "B2" | "C1" | "C2"> = attempts
        .map((a) => a.certifiedLevelAtThisStep)
        .filter((x): x is "A1" | "A2" | "B1" | "B2" | "C1" | "C2" => Boolean(x));

    if (achieved.length === 0) return res.status(StatusCodes.BAD_REQUEST).json({ message: "No completed attempts to certify" });

    const highest = pickHighestLevel(achieved);
    await Certificate.create({ userId: user._id, userEmail: user.email, highestLevel: highest });

    // Generate PDF in memory
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", async () => {
        const pdfBuffer = Buffer.concat(chunks);
        // Try email if configured
        try {
            await sendMail({ to: user.email, subject: "Your Test_School Certificate", html: `<p>Congratulations! Highest level: <b>${highest}</b></p>` });
        } catch { }
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `attachment; filename=certificate_${highest}.pdf`);
        return res.status(StatusCodes.OK).send(pdfBuffer);
    });

    doc.fontSize(22).text("Test_School Certificate", { align: "center" });
    doc.moveDown();
    doc.fontSize(14).text(`Awarded to: ${user.email}`);
    doc.text(`Highest Level Achieved: ${highest}`);
    doc.text(`Issued: ${new Date().toLocaleString()}`);
    doc.moveDown();
    doc.text("This certificate recognizes your digital competency level based on the multi-step assessment.");
    doc.end();
}