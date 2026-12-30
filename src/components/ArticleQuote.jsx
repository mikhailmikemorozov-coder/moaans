import { Link } from "react-router-dom";

export function ArticleQuote({ combined = false, nissan = false }) {
  const to = combined ? "/?service=lathe&quote=combined#prices"
    : nissan ? "/?service=paint&example=nissan#prices" : "/?service=paint#prices";
  return (
    <Link to={to} style={{
      display: "inline-flex", alignItems: "center", minHeight: 44, maxWidth: "100%",
      font: "bold 16px/1.4 var(--sans)", color: "var(--ember, var(--lamp, #ffaa66))",
    }}>
      {combined ? "Рассчитать покраску с проточкой →" : "Рассчитать покраску дисков →"}
    </Link>
  );
}
