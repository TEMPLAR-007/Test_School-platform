import { configureStore, createSlice, type PayloadAction, combineReducers } from "@reduxjs/toolkit";
import { persistStore, persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage";
import { api } from "../lib/api";

export type UserRole = "Admin" | "Student" | "Supervisor";

interface AuthState {
    accessToken: string | null;
    refreshToken: string | null;
    user: { id: string; email: string; role: UserRole; isEmailVerified: boolean } | null;
}

const initialAuthState: AuthState = {
    accessToken: null,
    refreshToken: null,
    user: null,
};

const authSlice = createSlice({
    name: "auth",
    initialState: initialAuthState,
    reducers: {
        setCredentials: (
            state,
            action: PayloadAction<{ accessToken: string; refreshToken: string; user: AuthState["user"] }>
        ) => {
            state.accessToken = action.payload.accessToken;
            state.refreshToken = action.payload.refreshToken;
            state.user = action.payload.user ?? state.user;
        },
        clearAuth: (state) => {
            state.accessToken = null;
            state.refreshToken = null;
            state.user = null;
        },
    },
});

export const { setCredentials, clearAuth } = authSlice.actions;

const rootReducer = combineReducers({
    [api.reducerPath]: api.reducer,
    auth: authSlice.reducer,
});

const persistedReducer = persistReducer({ key: "root", storage, whitelist: ["auth"] }, rootReducer);

export const store = configureStore({
    reducer: persistedReducer,
    middleware: (gDM) => gDM({ serializableCheck: false }).concat(api.middleware),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;