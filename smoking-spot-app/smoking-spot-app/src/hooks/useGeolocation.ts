import { useEffect, useState } from "react";

interface GeolocationState {
  latitude: number | null;
  longitude: number | null;
  loading: boolean;
  error: string | null;
}

// 投稿・地図表示のどちらでも使う現在地取得フック。
// 取得に失敗した場合は呼び出し側でデフォルト位置にフォールバックする。
export function useGeolocation(): GeolocationState {
  const [state, setState] = useState<GeolocationState>({
    latitude: null,
    longitude: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    if (!("geolocation" in navigator)) {
      setState({
        latitude: null,
        longitude: null,
        loading: false,
        error: "この端末では位置情報が利用できません",
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          loading: false,
          error: null,
        });
      },
      () => {
        setState({
          latitude: null,
          longitude: null,
          loading: false,
          error: "位置情報を取得できませんでした",
        });
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, []);

  return state;
}
