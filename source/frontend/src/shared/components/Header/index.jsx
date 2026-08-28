import { useSiteContent } from "../../content/SiteContentContext.js";
import Brand from "../Brand.jsx";
import HeaderActions from "./HeaderActions.jsx";
import HeaderNav from "./HeaderNav.jsx";
import MobilePanel from "./MobilePanel.jsx";
import useMobileMenu from "./useMobileMenu.js";

export default function Header({ onBook }) {
  const { closeMenu, menuOpen, toggleMenu } = useMobileMenu();
  const { site } = useSiteContent();

  return (
    <header className="site-header" id="top">
      <div className="shell header-inner">
        <Brand onClick={closeMenu} />
        <HeaderNav links={site.navLinks} />
        <HeaderActions bookingLabel={site.bookingLabel} menuOpen={menuOpen} onBook={onBook} onToggleMenu={toggleMenu} />
      </div>
      <MobilePanel bookingLabel={site.bookingLabel} links={site.navLinks} onBook={onBook} onClose={closeMenu} />
    </header>
  );
}
