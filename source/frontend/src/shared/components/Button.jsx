export default function Button({ children, className = "", variant = "primary", ...props }) {
  const classes = `btn btn-${variant} ${className}`.trim();
  return (
    <button className={classes} type="button" {...props}>
      {children}
    </button>
  );
}
