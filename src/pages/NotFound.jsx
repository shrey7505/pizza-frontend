import { ArrowRight, Compass, Home, Pizza, Search } from "lucide-react";
import { Link } from "react-router-dom";
import logoImg from "../assets/logo.png";

function NotFound() {
  return (
    <section className="not-found-page">
      <div className="not-found-page__glow not-found-page__glow--left" />
      <div className="not-found-page__glow not-found-page__glow--right" />

      <div className="not-found-card">
        <div className="not-found-card__media">
          <div className="not-found-card__orbit not-found-card__orbit--outer" />
          <div className="not-found-card__orbit not-found-card__orbit--inner" />

          <div className="not-found-card__logo-wrap">
            <img
              className="not-found-card__logo"
              src={logoImg}
              alt="Pizza Shop logo"
            />
          </div>

          <div className="not-found-card__badge">
            <Pizza size={16} />
            Lost your slice?
          </div>
        </div>

        <div className="not-found-card__content">
          <p className="not-found-card__eyebrow">Error 404</p>
          <h1 className="not-found-card__title">This page is out for delivery.</h1>
          <p className="not-found-card__description">
            The link you opened does not point to an active page. Let&apos;s get
            you back to the menu, the homepage, or somewhere useful.
          </p>

          <div className="not-found-card__actions">
            <Link className="not-found-button not-found-button--primary" to="/">
              <Home size={18} />
              Back Home
            </Link>
            <Link className="not-found-button not-found-button--secondary" to="/menu">
              <Compass size={18} />
              Explore Menu
            </Link>
          </div>

          <div className="not-found-card__tips">
            <div className="not-found-tip">
              <Search size={18} />
              Check the URL for a typo or outdated bookmark.
            </div>
            <div className="not-found-tip">
              <ArrowRight size={18} />
              Head to the menu to keep your order moving.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default NotFound;
