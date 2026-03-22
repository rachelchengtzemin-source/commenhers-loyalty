/**
 * Commenhers-style testimonials strip – adds colour and trust (from https://commenhers.com/workshop/)
 */
export function TestimonialsStrip() {
  const items = [
    {
      quote: "The Upcycled Drawstring Bag workshop is very eventful. The challenges were very interesting and we manage to make our bags.",
      author: "Hikmah",
      context: "PSA Upcycled Pouch Workshop Participant",
    },
    {
      quote: "The trainers are very helpful, they gave me great guidance during the upcycling session.",
      author: "Aishah",
      context: "PSA Upcycled Pouch Workshop",
    },
  ];

  return (
    <section className="testimonials-strip" aria-label="Testimonials">
      <h2 className="section-title" style={{ textAlign: "center", marginBottom: "1.5rem" }}>
        What partners say
      </h2>
      <div className="testimonials-grid">
        {items.map((t, i) => (
          <blockquote key={i} className="testimonial-card card card--warm">
            <p className="testimonial-quote">"{t.quote}"</p>
            <footer>
              <cite className="testimonial-author">{t.author}</cite>
              <span className="testimonial-context">{t.context}</span>
            </footer>
          </blockquote>
        ))}
      </div>
      <style>{`
        .testimonials-strip {
          padding: 2.5rem 0;
          background: linear-gradient(180deg, rgba(197,224,180,0.25) 0%, transparent 50%);
        }
        .testimonials-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.25rem;
        }
        .testimonial-card {
          padding: 1.5rem;
        }
        .testimonial-quote {
          font-size: 0.9375rem;
          font-style: italic;
          color: var(--text);
          margin: 0 0 1rem;
          line-height: 1.6;
        }
        .testimonial-card footer {
          font-size: 0.8125rem;
          color: var(--text-muted);
        }
        .testimonial-author {
          font-style: normal;
          font-weight: 700;
          color: var(--green-dark);
        }
        .testimonial-context {
          display: block;
          margin-top: 0.25rem;
        }
      `}</style>
    </section>
  );
}
