import { createContext, useContext } from "react";

// True only inside the 404 shell (provided by LocaleNotFound). The language
// toggle reads it to point at the other locale's home instead of the other
// locale's version of a path that does not exist either. Its own module so the
// toggle does not import the 404 shell (which renders the toggle's Sidebar).
export const NotFoundContext = createContext(false);

export const useIsNotFound = () => useContext(NotFoundContext);
