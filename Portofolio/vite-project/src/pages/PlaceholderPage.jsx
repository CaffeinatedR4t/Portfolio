import { componentUtilities } from "../styles/componentUtilities.js";
function PlaceholderPage({
  title
}) {
  return <div className={componentUtilities.PlaceholderPage}>{<section className="placeholder-page">
      <h1 className="section-title">{title}</h1>
      <p className="section-subtitle">Coming soon</p>
    </section>}</div>;
}
export default PlaceholderPage;
