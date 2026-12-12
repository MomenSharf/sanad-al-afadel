"use client"

import * as React from "react"

export type Dir = "ltr" | "rtl"

/**
 * Radix dropdowns, selects and dialogs render in a portal (outside the table),
 * so they do not inherit the table's `dir`. This context hands the direction to
 * each of them explicitly, so menus open on the correct side in RTL.
 */
const DirectionContext = React.createContext<Dir>("rtl")

export const DirectionProvider = DirectionContext.Provider
export const useDir = () => React.useContext(DirectionContext)
