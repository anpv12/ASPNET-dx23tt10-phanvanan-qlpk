import useDisclosure from "../../hooks/useDisclosure.js";
import { useSiteContent } from "../../content/SiteContentContext.js";
import FooterContact from "./FooterContact.jsx";
import FooterLegal from "./FooterLegal.jsx";
import FooterLicensePreview from "./FooterLicensePreview.jsx";
import { footerQuickLinks } from "./footerLinks.js";
import FooterQuickLinks from "./FooterQuickLinks.jsx";
import FooterSocial from "./FooterSocial.jsx";
import LicenseLightbox from "./LicenseLightbox.jsx";

export default function Footer() {
  const license = useDisclosure();
  const { site } = useSiteContent();

  return (
    <>
      <footer className="site-footer">
        <div className="shell footer-layout">
          <FooterLicensePreview legal={site.legal} onOpen={license.open} />
          <div className="footer-grid">
            <FooterLegal legal={site.legal} />
            <FooterQuickLinks links={footerQuickLinks(site.navLinks)} />
            <FooterContact contact={site.contact} />
            <FooterSocial contact={site.contact} />
          </div>
        </div>
      </footer>
      <LicenseLightbox isOpen={license.isOpen} legal={site.legal} onClose={license.close} />
    </>
  );
}
