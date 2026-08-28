export default function PartnerLogoMark({ partner }) {
  return partner.logo ? <img src={partner.logo} alt={`Logo ${partner.name}`} /> : <span>{partner.initials}</span>;
}
