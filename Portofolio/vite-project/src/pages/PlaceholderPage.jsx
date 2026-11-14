import './PlaceholderPage.css'

function PlaceholderPage({ title }) {
  return (
    <section className="placeholder-page">
      <h1 className="section-title">{title}</h1>
      <p className="section-subtitle">Coming soon</p>
    </section>
  )
}

export default PlaceholderPage
