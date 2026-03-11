import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface UiState {
  searchQuery: string;
  categoryFilter: string | null;
  /** Add more global UI/filter state as needed */
}

const initialState: UiState = {
  searchQuery: "",
  categoryFilter: null,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setCategoryFilter: (state, action: PayloadAction<string | null>) => {
      state.categoryFilter = action.payload;
    },
    resetFilters: (state) => {
      state.searchQuery = "";
      state.categoryFilter = null;
    },
  },
});

export const { setSearchQuery, setCategoryFilter, resetFilters } =
  uiSlice.actions;
export default uiSlice.reducer;
