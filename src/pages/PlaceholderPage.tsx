interface PlaceholderPageProps {
  title: string;
  description: string;
}

export default function PlaceholderPage({
  title,
  description,
}: PlaceholderPageProps) {

  return (
    <section className="placeholder-page">

      <div>
        <span className="section-label">
          WAREHOUSE MANAGEMENT
        </span>

        <h1>{title}</h1>

        <p>{description}</p>
      </div>

      <div className="placeholder-content">
        <p>
          This section will be implemented in an upcoming checkpoint.
        </p>
      </div>

    </section>
  );
}