import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
export const PublicLayout = ({ children }: { children: React.ReactNode }) => (<><a href="#main" className="sr-only focus:not-sr-only">Skip to content</a><Navbar /><main id="main">{children}</main><Footer /></>);
