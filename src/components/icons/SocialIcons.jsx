// Icônes de marques : lucide-react les a retirées à partir de la v1. Tracés pleins, en 24x24,
// qui prennent la couleur du texte (currentColor) et la taille de la classe CSS reçue.
function SocialIcon({ path, ...props }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" {...props}>
      <path d={path} />
    </svg>
  );
}

export const Facebook = (props) => (
  <SocialIcon path="M14 8V6.5c0-.8.2-1.2 1.3-1.2H17V2h-2.7C11.4 2 10 3.7 10 6.2V8H7.5v3.4H10V22h4V11.4h2.8L17.3 8z" {...props} />
);

export const Linkedin = (props) => (
  <SocialIcon
    path="M4 9h4v12H4zM6 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM10 9h3.8v1.7c.6-1.1 2-2 3.9-2 3.5 0 4.3 2.3 4.3 5.3V21h-4v-6c0-1.4 0-3.2-2-3.2s-2.1 1.5-2.1 3.1V21h-4z"
    {...props}
  />
);

export const Twitter = (props) => (
  <SocialIcon
    path="M18.2 2.5h3.3l-7.2 8.3 8.5 11.2h-6.7l-5.2-6.8-6 6.8H1.6l7.7-8.8L1.2 2.5h6.8l4.7 6.2zm-1.2 17.5h1.8L7 4.4H5.1z"
    {...props}
  />
);
