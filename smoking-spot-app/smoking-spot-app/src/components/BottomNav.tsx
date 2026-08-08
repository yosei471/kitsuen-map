import { NavLink } from "react-router-dom";

const items = [
  { to: "/", label: "地図", icon: "🗺️", end: true },
  { to: "/post", label: "投稿する", icon: "➕", end: false },
];

export function BottomNav() {
  return (
    <nav className="bottom-nav">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            `bottom-nav__item${isActive ? " bottom-nav__item--active" : ""}`
          }
        >
          <span aria-hidden="true" style={{ fontSize: 18 }}>
            {item.icon}
          </span>
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
