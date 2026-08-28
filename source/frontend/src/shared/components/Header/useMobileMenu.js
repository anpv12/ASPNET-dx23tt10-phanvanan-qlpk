import { useEffect } from "react";
import useDisclosure from "../../hooks/useDisclosure.js";

export default function useMobileMenu() {
  const { close: closeMenu, isOpen: menuOpen, toggle: toggleMenu } = useDisclosure();

  useEffect(() => {
    document.body.classList.toggle("nav-open", menuOpen);
    return () => document.body.classList.remove("nav-open");
  }, [menuOpen]);

  return { closeMenu, menuOpen, toggleMenu };
}
