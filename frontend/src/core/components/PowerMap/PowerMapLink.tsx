import L from "leaflet";
import { Polyline, Popup, useMap } from "react-leaflet";
import type { LatLngExpression, LatLngTuple } from "leaflet";
import { useNavigate } from "react-router";
import { useMemo, useEffect, useRef, useState, useCallback } from "react";

import { ExternalLink } from "lucide-react";

function CenteredPopup({
  children,
  ...props
}: React.ComponentProps<typeof Popup> & { children: React.ReactNode }) {
  const map = useMap();
  const popupRef = useRef<L.Popup | null>(null);

  useEffect(() => {
    const popup = popupRef.current;
    if (!popup) return;

    const onPopupOpen = (e: L.PopupEvent) => {
      if (e.popup === popup) {
        requestAnimationFrame(() => {
          const p = popup as unknown as { _latlng?: L.LatLng };
          if (p._latlng) {
            map.panTo(p._latlng, { animate: true, duration: 0.3 });
          }
        });
      }
    };

    map.on("popupopen", onPopupOpen);

    return () => {
      map.off("popupopen", onPopupOpen);
    };
  }, [map]);

  return <Popup ref={popupRef} {...props}>{children}</Popup>;
}

function toTuple(latLng: LatLngExpression): LatLngTuple {
  if (Array.isArray(latLng)) {
    return [latLng[0], latLng[1]];
  }
  if ("lat" in latLng && "lng" in latLng) {
    return [latLng.lat, latLng.lng];
  }
  return [0, 0];
}

interface PowerMapLinkProps {
  from: LatLngExpression;
  to: LatLngExpression;
  link: {
    id: number;
    name: string;
    cable_type: string;
    cross_section: number;
    allowed_current: number;
    length: number | null;
    is_active: boolean;
    from_post?: { name: string; id: number };
    to_post?: { name: string; id: number };
  };
  onClick?: (linkId: number) => void;
  style?: {
    color?: string;
    weight?: number;
    opacity?: number;
    dashArray?: string;
  };
  hoverStyle?: {
    color?: string;
    weight?: number;
    opacity?: number;
  };
}

function LinkPopup({
  link,
  onViewDetails,
}: {
  link: PowerMapLinkProps["link"];
  onViewDetails: () => void;
}) {
  const formatNumber = (value: unknown) => {
    const num = Number(value);
    return Number.isFinite(num) ? num.toLocaleString("fa-IR") : "—";
  };

  return (
    <div dir="rtl" className="min-w-[260px] max-w-[320px] p-2">
      <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-2 mb-2">
        <div>
          <div className="font-semibold text-slate-900">{link.name}</div>
          <div className="mt-0.5 text-[11px] text-slate-500">
            {link.from_post?.name} → {link.to_post?.name}
          </div>
        </div>
        <span
          className={`flex-shrink-0 rounded-full border px-2 py-0.5 text-[10px] ${
            link.is_active
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {link.is_active ? "فعال" : "غیرفعال"}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 text-[11px] mb-2">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
          <span className="text-slate-500">نوع کابل</span>
          <div className="mt-0.5 font-medium text-slate-800">{link.cable_type}</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
          <span className="text-slate-500">مقطع (mm²)</span>
          <div className="mt-0.5 font-medium text-slate-800">{formatNumber(link.cross_section)}</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
          <span className="text-slate-500">جریان مجاز (A)</span>
          <div className="mt-0.5 font-medium text-slate-800">{formatNumber(link.allowed_current)}</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
          <span className="text-slate-500">طول (م)</span>
          <div className="mt-0.5 font-medium text-slate-800">{formatNumber(link.length)}</div>
        </div>
      </div>

      <div className="flex items-center justify-end pt-2 border-t border-slate-200">
        <button
          type="button"
          onClick={onViewDetails}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-medium text-slate-700 transition hover:bg-slate-100"
        >
          <ExternalLink size={13} />
          مشاهده جزئیات
        </button>
      </div>
    </div>
  );
}

export function PowerMapLink({
  from,
  to,
  link,
  onClick,
  style = {},
  hoverStyle = {},
  animated = true,
}: PowerMapLinkProps & { animated?: boolean }) {
  const navigate = useNavigate();
  const polylineRef = useRef<L.Polyline | null>(null);
  const popupRef = useRef<L.Popup | null>(null);
  const animationRef = useRef<number | null>(null);
  const dashOffsetRef = useRef(0);
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  const baseColor = link.is_active ? "#3b82f6" : "#ef4444";
  const hoverColor = link.is_active ? "#2563eb" : "#dc2626";

  const defaultStyle = useMemo(
    () => ({
      color: baseColor,
      weight: 2.5,
      opacity: 0.85,
      dashArray: "10 8",
      lineCap: "round" as const,
      lineJoin: "round" as const,
      ...style,
    }),
    [baseColor, style]
  );

  const defaultHoverStyle = useMemo(
    () => ({
      color: hoverColor,
      weight: 4.5,
      opacity: 1,
      filter: "drop-shadow(0 0 8px currentColor)",
      ...hoverStyle,
    }),
    [hoverColor, hoverStyle]
  );

  useEffect(() => {
    if (!animated || !link.is_active) return;

    const animate = () => {
      dashOffsetRef.current -= 0.8;
      if (polylineRef.current) {
        polylineRef.current.setStyle({ dashOffset: String(dashOffsetRef.current) });
      }
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [animated, link.is_active]);

  const openPopup = useCallback((map: L.Map) => {
    if (popupRef.current && !isPopupOpen) {
      const fromTuple = toTuple(from);
      const toTuple_ = toTuple(to);
      const latlng = L.latLng(
        (fromTuple[0] + toTuple_[0]) / 2,
        (fromTuple[1] + toTuple_[1]) / 2
      );
      popupRef.current.setLatLng(latlng).openOn(map);
      setIsPopupOpen(true);
    }
  }, [from, to, isPopupOpen]);

  const closePopup = useCallback(() => {
    if (popupRef.current && isPopupOpen) {
      popupRef.current.close();
      setIsPopupOpen(false);
    }
  }, [isPopupOpen]);

  const handleClick = useCallback((event: L.LeafletMouseEvent) => {
    event.originalEvent.stopPropagation();
    const map = event.target._map;

    if (onClick) {
      onClick(link.id);
    } else if (map) {
      openPopup(map);
    } else {
      navigate(`/links/${link.id}`);
    }
  }, [onClick, link.id, navigate, openPopup]);

  const handleMouseOver = useCallback((event: L.LeafletMouseEvent) => {
    const layer = event.target;
    layer.setStyle(defaultHoverStyle);
    layer.bringToFront();
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  }, [defaultHoverStyle]);

  const handleMouseOut = useCallback((event: L.LeafletMouseEvent) => {
    const layer = event.target;
    layer.setStyle(defaultStyle);
    if (animated && link.is_active && !animationRef.current) {
      const animate = () => {
        dashOffsetRef.current -= 0.8;
        if (polylineRef.current) {
          polylineRef.current.setStyle({ dashOffset: String(dashOffsetRef.current) });
        }
        animationRef.current = requestAnimationFrame(animate);
      };
      animationRef.current = requestAnimationFrame(animate);
    }
  }, [defaultStyle, animated, link.is_active]);

  const eventHandlers = useMemo(
    () => ({
      click: handleClick,
      mouseover: handleMouseOver,
      mouseout: handleMouseOut,
    }),
    [handleClick, handleMouseOver, handleMouseOut]
  );

  return (
    <Polyline
      ref={polylineRef}
      positions={[from, to]}
      pathOptions={defaultStyle}
      eventHandlers={eventHandlers}
      interactive={true}
    >
      <CenteredPopup
        ref={popupRef}
        maxWidth={340}
        minWidth={280}
        maxHeight={400}
        autoPan
        autoPanPaddingTopLeft={[24, 140]}
        autoPanPaddingBottomRight={[24, 140]}
        autoPanPadding={[24, 140]}
        keepInView
        className="link-popup"
      >
        <LinkPopup
          link={link}
          onViewDetails={() => navigate(`/links/${link.id}`)}
        />
      </CenteredPopup>
    </Polyline>
  );
}

export interface LinkWithPosition {
  id: number;
  name: string;
  cable_type: string;
  cross_section: number;
  allowed_current: number;
  length: number | null;
  is_active: boolean;
  from_post_id: number;
  to_post_id: number;
  from_post?: { name: string; id: number; latitude: number; longitude: number };
  to_post?: { name: string; id: number; latitude: number; longitude: number };
  from: [number, number];
  to: [number, number];
}

export interface PostMinimal {
  id: number | string;
  latitude: number;
  longitude: number;
  name: string;
}

export function useLinkPositionsMemo(
  links: Array<{
    id: number;
    name: string;
    cable_type: string;
    cross_section: number;
    allowed_current: number;
    length: number | null;
    is_active: boolean;
    from_post_id: number;
    to_post_id: number;
    from_post?: { name: string; id: number; latitude: number; longitude: number };
    to_post?: { name: string; id: number; latitude: number; longitude: number };
  }>,
  posts: PostMinimal[]
): LinkWithPosition[] {
  const postMap = useMemo(
    () => new Map(posts.map((p) => [String(p.id), p])),
    [posts]
  );

  const cacheRef = useRef<Map<number, LinkWithPosition>>(new Map());

  return useMemo(() => {
    const result: LinkWithPosition[] = [];

    for (const link of links) {
      const fromPost = link.from_post ?? postMap.get(String(link.from_post_id));
      const toPost = link.to_post ?? postMap.get(String(link.to_post_id));

      if (!fromPost || !toPost) continue;

      if (
        !Number.isFinite(fromPost.latitude) ||
        !Number.isFinite(fromPost.longitude) ||
        !Number.isFinite(toPost.latitude) ||
        !Number.isFinite(toPost.longitude)
      ) {
        continue;
      }

      const cached = cacheRef.current.get(link.id);
      const newPositions: [number, number] = [fromPost.latitude, fromPost.longitude];
      const newToPositions: [number, number] = [toPost.latitude, toPost.longitude];

      if (
        cached &&
        cached.from[0] === newPositions[0] &&
        cached.from[1] === newPositions[1] &&
        cached.to[0] === newToPositions[0] &&
        cached.to[1] === newToPositions[1] &&
        cached.is_active === link.is_active &&
        cached.cable_type === link.cable_type &&
        cached.cross_section === link.cross_section &&
        cached.allowed_current === link.allowed_current &&
        cached.length === link.length
      ) {
        result.push(cached);
      } else {
        const newLink: LinkWithPosition = {
          ...link,
          from: newPositions,
          to: newToPositions,
        };
        cacheRef.current.set(link.id, newLink);
        result.push(newLink);
      }
    }

    const currentIds = new Set(links.map((l) => l.id));
    for (const [id] of cacheRef.current) {
      if (!currentIds.has(id)) {
        cacheRef.current.delete(id);
      }
    }

    return result;
  }, [links, postMap]);
}