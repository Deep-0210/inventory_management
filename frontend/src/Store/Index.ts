import { configureStore, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import { LogInUserData } from '../Types/Types';

interface UserState {
    currentUser: LogInUserData | null;
}

const initialState: UserState = { currentUser: null };

const logInUserDataSlice = createSlice({
    name: 'logInUserData',
    initialState,
    reducers: {
        logInUserData(state, action: PayloadAction<LogInUserData>) {
            state.currentUser = action.payload;
        },
        refreshUserData(state, action: PayloadAction<LogInUserData>) {
            if (state.currentUser && state.currentUser._id === action.payload._id) {
                state.currentUser = action.payload;
            }
        },
        clearLogInUserData(state) {
            state.currentUser = null;
        },
    },
});

const store = configureStore({ reducer: logInUserDataSlice.reducer });

export const logInUserAction = logInUserDataSlice.actions;
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
export const selectCurrentUser = (state: RootState) => state.currentUser;

export default store;
