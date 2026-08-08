import L from "leaflet";

// leafletのデフォルトマーカー画像はバンドラー環境でパスが壊れやすいため、
// divIconで自前定義する。公式/非公式で見た目を変えて識別しやすくする。
function makeIcon(bg: string, emoji: string) {
  return L.divIcon({
    className: "",
    html: `<div style="
      width: 34px; height: 34px; border-radius: 50% 50% 50% 0;
      background: ${bg}; transform: rotate(-45deg);
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 2px 6px rgba(0,0,0,0.25);
    ">
      <span style="transform: rotate(45deg); font-size: 16px;">${emoji}</span>
    </div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
    popupAnchor: [0, -34],
  });
}

export const officialIcon = makeIcon("#EF9F27", "🏢");
export const communityIcon = makeIcon("#D85A30", "🚬");

export const currentLocationIcon = L.divIcon({
  className: "",
  html: `<div style="
    width: 18px; height: 18px; border-radius: 50%;
    background: #378ADD; border: 3px solid white;
    box-shadow: 0 0 0 4px rgba(55,138,221,0.25);
  "></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});
