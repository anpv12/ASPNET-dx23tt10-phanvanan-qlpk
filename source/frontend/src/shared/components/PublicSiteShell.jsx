import Footer from "./Footer/index.jsx";
import Header from "./Header/index.jsx";
import IconSprite from "./IconSprite.jsx";
import SiteOverlays from "./SiteOverlays.jsx";
import { SiteContentProvider } from "../content/SiteContentProvider.jsx";
import useSiteModals from "../hooks/useSiteModals.js";

function PublicSiteChrome({ children }) {
  const { modalActions, modalState } = useSiteModals();

  return (
    <>
      <IconSprite />
      <Header onBook={modalActions.openBooking} />
      {children}
      <Footer />
      <SiteOverlays modalActions={modalActions} modalState={modalState} />
    </>
  );
}

export default function PublicSiteShell({ children }) {
  return (
    <SiteContentProvider>
      <PublicSiteChrome>{children}</PublicSiteChrome>
    </SiteContentProvider>
  );
}
