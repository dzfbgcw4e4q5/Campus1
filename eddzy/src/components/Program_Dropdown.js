import React from "react";
import { Link } from "react-router-dom";

export default function ProgramDropdown({ items, hoveredItem, setHoveredItem, getRouteForItem }) {

  const columnCount = 3;
  const columns = Array.from({ length: columnCount }, (_, i) =>
    items.filter((_, index) => index % columnCount === i)
  );

  return (
    <div
    style={{
    position: "absolute",
    top: "120%", // <-- lowered from 100% to 120%
    backgroundColor: "white",
    boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
    padding: "16px",
    margin: 0,
    zIndex: 1000,
    display: "flex", // corrected from "content" to "flex"
    gap: "40px",
    whiteSpace: "nowrap",
    minWidth: "500px",
      }}
    >
      {columns.map((col, colIndex) => (
        <ul key={colIndex} style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {col.map((item, index) => (
            <li key={index}>
              <Link
                to={getRouteForItem(item)}
                style={{
                  display: "block",
                  padding: "6px 0",
                  textDecoration: "none",
                  color: hoveredItem === `programs-${colIndex}-${index}` ? "#00A884" : "black",
                  fontSize: "14px",
                }}
                onMouseEnter={() => setHoveredItem(`programs-${colIndex}-${index}`)}
                onMouseLeave={() => setHoveredItem(null)}
              >
                {item}
              </Link>
            </li>
          ))}
        </ul>   
      ))}
    </div>
  );
}