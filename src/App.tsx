import React, { useCallback, useEffect, useRef, useState, useMemo } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { Sparkles, MapPin, ChevronDown, Volume2, VolumeX, X, Hotel, MailOpen, Heart, Stars } from "lucide-react";
import { useInView } from 'react-intersection-observer';
import { readGuestFromLocation } from "./guest";

/**
 * Premium Sri Lankan Wedding Invitation Theme
 * Names: Udara & Tharindu
 * Background: Cream/Sand
 * Accents: Green/Brown
 */

const gateBackground = "/opt/gate.webp";
const logoImage = "/opt/logo.webp";
const heroBackground = "/opt/hero.webp";
const countdownFrame = "/opt/countdown.webp";
const invitationCard = "/opt/card.webp";
const venueScroll = "/opt/venue.webp";
const introVideo = "/opt/intro.mp4";
const introPoster = "/opt/intro_poster.webp";
const backgroundMusic = "/opt/canon_in_d_strings.m4a";
/** Apps Script web app (code.gs) that saves RSVPs + wishes to the Google Sheet. */
const googleScriptUrl =
  "https://script.google.com/macros/s/AKfycby8mSpWpQUG6EuRFFH4ifVJ-TayvjxDDEPeaMTS9HUEthcALIgisBy_YJ9kbWWqpbsh/exec";

/** iOS / Android block unmuted autoplay; iPadOS may report as MacIntel. */
function isLikelyMobileOrTablet() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  if (/iPhone|iPad|iPod|Android/i.test(ua)) return true;
  if (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) return true;
  return false;
}

function FloatingPetals() {
  const [isLowPowerMode, setIsLowPowerMode] = useState(false);
  const [petals, setPetals] = useState<
    Array<{
      id: number;
      x: number;
      size: number;
      rotation: number;
      duration: number;
      delay: number;
      color: string;
      drift: number;
    }>
  >([]);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.innerWidth < 768;
    setIsLowPowerMode(reduceMotion || isMobile);

    if (reduceMotion) {
      setPetals([]);
      return;
    }

    const colors = ["#e8b4b0", "#f3d1cc", "#d9bc72", "#c9d3b8", "#fbe9e4", "#ffffff"];
    const petalCount = isMobile ? 15 : 25;
    const newPetals = Array.from({ length: petalCount }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      size: Math.random() * 8 + 6,
      rotation: Math.random() * 360,
      duration: Math.random() * 12 + 14,
      delay: Math.random() * 20,
      color: colors[Math.floor(Math.random() * colors.length)],
      drift: Math.random() * 30 - 15,
    }));

    setPetals(newPetals);
  }, []);

  return (
    <div
      className={`pointer-events-none fixed inset-0 overflow-hidden z-40 ${isLowPowerMode ? "opacity-70" : ""
        }`}
    >
      {petals.map((petal) => (
        <motion.div
          key={petal.id}
          className="absolute drop-shadow-[0_2px_6px_rgba(227,207,172,0.4)]"
          style={{ color: petal.color }}
          initial={{
            x: `${petal.x}vw`,
            y: "-10vh",
            rotate: petal.rotation,
            opacity: 0,
          }}
          animate={{
            y: "110vh",
            x: `${petal.x + petal.drift}vw`,
            rotate: petal.rotation + (isLowPowerMode ? 360 : 720),
            opacity: [0, 0.9, 0.8, 0],
          }}
          transition={{
            duration: isLowPowerMode ? petal.duration * 1.2 : petal.duration,
            repeat: Infinity,
            delay: petal.delay,
            ease: "linear",
          }}
        >
          <svg
            width={petal.size}
            height={petal.size}
            viewBox="0 0 24 24"
            fill="currentColor"
            className="drop-shadow-sm"
          >
            <path d="M12,2C12,2 10,6 10,10C10,14 12,22 12,22C12,22 14,14 14,10C14,6 12,2 12,2Z" />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}

function CountdownTimer() {
  const { ref, inView } = useInView({
    threshold: 0.15,
    triggerOnce: true,
  });

  const targetDate = useMemo(() => new Date("July 7, 2027 10:30:00").getTime(), []);

  const getTimeLeft = (): { days: number; hours: number; minutes: number; seconds: number } => {
    const now = new Date().getTime();
    const difference = targetDate - now;

    if (difference <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    }

    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60),
    };
  };

  const [timeLeft, setTimeLeft] = useState(getTimeLeft());

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeLeft());
    }, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  const countdownItems = [
    { label: 'Days', value: timeLeft.days },
    { label: 'Hours', value: timeLeft.hours },
    { label: 'Minutes', value: timeLeft.minutes },
    { label: 'Seconds', value: timeLeft.seconds },
  ];

  // Positions of the four gold boxes in the artwork (percent of image size)
  const boxes = [
    { left: "11.4%", top: "42.4%" },
    { left: "51.2%", top: "42.4%" },
    { left: "11.4%", top: "62.7%" },
    { left: "51.2%", top: "62.7%" },
  ];

  return (
    <section
      ref={ref}
      className="relative z-20 flex w-full items-center justify-center overflow-hidden bg-[#f3e2da] max-sm:min-h-[100dvh] sm:py-16 md:py-24"
    >
      {/* Baroque countdown frame, shown whole */}
      <div className="@container relative aspect-[941/1672] w-full sm:max-w-[520px] sm:shadow-[0_30px_70px_-20px_rgba(142,95,92,0.35)]">
        <img src={countdownFrame} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" aria-hidden />

        {/* Heading in the open area under the cameo */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1 }}
          className="absolute inset-x-[16%] top-[15%] flex h-[24%] flex-col items-center justify-center text-center"
        >
          <p className="font-cinzel text-[2.8cqw] font-bold tracking-[0.4em] text-[#a8823a]">THE BIG DAY APPROACHES</p>
          <h2 className="mt-[2cqw] font-couple text-[11cqw] leading-[1.2] text-[#8e5f5c] [text-shadow:0_2px_6px_rgba(142,95,92,0.15)]">
            Counting Down
          </h2>
          <p className="mt-[1cqw] font-serif text-[4.2cqw] italic text-[#5e4a47]">to Wednesday, 07 July 2027</p>
        </motion.div>

        {/* Values inside the four gold boxes */}
        {countdownItems.map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={inView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 0.8, delay: 0.3 + i * 0.12 }}
            className="absolute flex h-[19.3%] w-[37.4%] flex-col items-center justify-center"
            style={boxes[i]}
          >
            <div className="relative flex h-[16cqw] w-full items-center justify-center overflow-hidden">
              <AnimatePresence mode="popLayout">
                <motion.span
                  key={item.value}
                  initial={{ y: "60%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: "-60%", opacity: 0 }}
                  transition={{ type: "spring", stiffness: 260, damping: 24 }}
                  className="absolute font-serif text-[14cqw] font-semibold leading-none text-[#8e5f5c] tabular-nums"
                >
                  {String(item.value).padStart(2, "0")}
                </motion.span>
              </AnimatePresence>
            </div>
            <p className="mt-[1cqw] font-cinzel text-[3cqw] font-bold uppercase tracking-[0.3em] text-[#a8823a]">{item.label}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/** Preload critical assets */
/** Warmed in the background while the guest is on the View Invitation page. */
const criticalAssets = [heroBackground, introPoster, invitationCard, countdownFrame, venueScroll];
function preloadAssets() {
  criticalAssets.forEach((src) => {
    const img = new Image();
    img.decoding = "async";
    img.src = src;
  });
  // Start downloading the intro video so it plays instantly after "View Invitation"
  if (!document.querySelector('link[data-intro-prefetch]')) {
    const link = document.createElement("link");
    link.rel = "preload";
    link.as = "video";
    link.href = introVideo;
    link.setAttribute("data-intro-prefetch", "");
    document.head.appendChild(link);
    const v = document.createElement("video");
    v.preload = "auto";
    v.muted = true;
    v.src = introVideo;
  }
}

function AccommodationModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  if (!isOpen) return null;

  const honeymoonRates = [
    {
      plan: "Full Board",
      rooms: [
        { name: "Superior Room", rate: "LKR 38,000.00", view: "Mountain View" },
        { name: "Super Deluxe Room", rate: "LKR 36,000.00", view: "Mountain View" },
        { name: "Deluxe Room", rate: "LKR 33,000.00", view: "Jungle View" },
      ],
    },
    {
      plan: "Half Board",
      rooms: [
        { name: "Superior Room", rate: "LKR 35,500.00", view: "Mountain View" },
        { name: "Super Deluxe Room", rate: "LKR 33,500.00", view: "Mountain View" },
        { name: "Deluxe Room", rate: "LKR 30,500.00", view: "Jungle View" },
      ],
    },
    {
      plan: "Bed & Breakfast",
      rooms: [
        { name: "Superior Room", rate: "LKR 32,000.00", view: "Mountain View" },
        { name: "Super Deluxe Room", rate: "LKR 30,000.00", view: "Mountain View" },
        { name: "Deluxe Room", rate: "LKR 27,000.00", view: "Jungle View" },
      ],
    },
    {
      plan: "Room Only",
      rooms: [
        { name: "Superior Room", rate: "LKR 29,000.00", view: "Mountain View" },
        { name: "Super Deluxe Room", rate: "LKR 27,000.00", view: "Mountain View" },
        { name: "Deluxe Room", rate: "LKR 24,000.00", view: "Jungle View" },
      ],
    },
  ];

  const doubleRates = [
    {
      plan: "Full Board",
      rooms: [
        { name: "Superior Room", rate: "LKR 35,000.00", view: "Mountain View" },
        { name: "Super Deluxe Room", rate: "LKR 33,000.00", view: "Mountain View" },
        { name: "Deluxe Room", rate: "LKR 30,000.00", view: "Jungle View" },
      ],
    },
    {
      plan: "Half Board",
      rooms: [
        { name: "Superior Room", rate: "LKR 32,500.00", view: "Mountain View" },
        { name: "Super Deluxe Room", rate: "LKR 30,500.00", view: "Mountain View" },
        { name: "Deluxe Room", rate: "LKR 27,500.00", view: "Jungle View" },
      ],
    },
    {
      plan: "Bed & Breakfast",
      rooms: [
        { name: "Superior Room", rate: "LKR 29,000.00", view: "Mountain View" },
        { name: "Super Deluxe Room", rate: "LKR 27,000.00", view: "Mountain View" },
        { name: "Deluxe Room", rate: "LKR 24,000.00", view: "Jungle View" },
      ],
    },
    {
      plan: "Room Only",
      rooms: [
        { name: "Superior Room", rate: "LKR 26,000.00", view: "Mountain View" },
        { name: "Super Deluxe Room", rate: "LKR 24,000.00", view: "Mountain View" },
        { name: "Deluxe Room", rate: "LKR 21,000.00", view: "Jungle View" },
      ],
    },
  ];

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative w-full max-w-4xl max-h-[90vh] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col"
      >
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-[#fbf4ee]">
          <div>
            <h2 className="font-cinzel text-xl md:text-2xl text-[#8e5f5c] font-bold">Accommodation Rates</h2>
            <p className="text-[10px] uppercase tracking-widest text-[#8e5f5c] mt-1">The Barn House, Panadura</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <X size={24} className="text-slate-400" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 md:p-10 bg-[#fbf4ee]/30">
          <div className="space-y-12">
            <div>
              <div className="flex items-center gap-4 mb-8">
                <div className="h-px flex-1 bg-[#8e5f5c]/30" />
                <h3 className="font-playball text-3xl text-[#8e5f5c]">Honeymoon Room Rates</h3>
                <div className="h-px flex-1 bg-[#8e5f5c]/30" />
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                {honeymoonRates.map((plan) => (
                  <div key={plan.plan} className="bg-white p-6 rounded-xl border border-[#c9a19a]/30 shadow-sm">
                    <h4 className="font-cinzel text-sm font-bold text-[#8e5f5c] mb-4 border-b border-[#c9a19a]/20 pb-2">{plan.plan}</h4>
                    <div className="space-y-3">
                      {plan.rooms.map((room) => (
                        <div key={room.name} className="flex justify-between items-center gap-4">
                          <div>
                            <p className="text-xs font-bold text-slate-700">{room.name}</p>
                            <p className="text-[10px] text-slate-400">{room.view}</p>
                          </div>
                          <p className="text-xs font-bold text-[#8e5f5c] whitespace-nowrap">{room.rate}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>


            <div>
              <div className="flex items-center gap-4 mb-8">
                <div className="h-px flex-1 bg-[#8e5f5c]/30" />
                <h3 className="font-playball text-3xl text-[#8e5f5c]">Double Room Rates</h3>
                <div className="h-px flex-1 bg-[#8e5f5c]/30" />
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                {doubleRates.map((plan) => (
                  <div key={plan.plan} className="bg-white p-6 rounded-xl border border-[#c9a19a]/30 shadow-sm">
                    <h4 className="font-cinzel text-sm font-bold text-[#8e5f5c] mb-4 border-b border-[#c9a19a]/20 pb-2">{plan.plan}</h4>
                    <div className="space-y-3">
                      {plan.rooms.map((room) => (
                        <div key={room.name} className="flex justify-between items-center gap-4">
                          <div>
                            <p className="text-xs font-bold text-slate-700">{room.name}</p>
                            <p className="text-[10px] text-slate-400">{room.view}</p>
                          </div>
                          <p className="text-xs font-bold text-[#8e5f5c] whitespace-nowrap">{room.rate}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6 pt-6 border-t border-slate-100">
              <div className="text-center">
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-1">Check In</p>
                <p className="font-cinzel text-xl text-[#8e5f5c]">2:00 PM</p>
              </div>
              <div className="text-center">
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-1">Check Out</p>
                <p className="font-cinzel text-xl text-[#8e5f5c]">12:00 PM</p>
              </div>
              <div className="text-center">
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-1">Availability</p>
                <p className="font-cinzel text-sm text-[#8e5f5c] leading-tight">Max 16 Rooms Available</p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 bg-white border-t border-slate-50 flex justify-center">
          <p className="text-[10px] text-slate-400 uppercase tracking-[0.2em] italic font-medium">Please contact the resort or couple for bookings</p>
        </div>
      </motion.div>
    </div>
  );
}

export default function WeddingInvitation() {
  const [isOpened, setIsOpened] = useState(false);
  const [introStage, setIntroStage] = useState<"gate" | "video">("gate");
  const [isAccommodationOpen, setIsAccommodationOpen] = useState(false);

  const [rsvpForm, setRsvpForm] = useState({
    name: "",
    place: "",
    attending: "yes",
    guests: "1",
  });

  // --- Personalization Logic ---
  const [guestName, setGuestName] = useState<string | null>(null);

  const [wishForm, setWishForm] = useState({
    name: "",
    message: "",
  });

  useEffect(() => {
    const invited = readGuestFromLocation();
    setGuestName(invited);
    // Pre-fill the Name fields with the name from the admin-generated link (guest can still edit).
    if (invited) {
      setRsvpForm((prev) => (prev.name ? prev : { ...prev, name: invited }));
      setWishForm((prev) => (prev.name ? prev : { ...prev, name: invited }));
    }
  }, []);
  // -----------------------------

  const [rsvpStatus, setRsvpStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [wishStatus, setWishStatus] = useState<"idle" | "sending" | "success" | "error">("idle");

  const [musicAudible, setMusicAudible] = useState(true);
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioUnlockedRef = useRef(false);
  const hasStartedMusicRef = useRef(false);

  const playMusic = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return false;

    try {
      audio.muted = false;
      audio.volume = 1;
      await audio.play();
      hasStartedMusicRef.current = true;
      audioUnlockedRef.current = true;
      setMusicAudible(true);
      return true;
    } catch (err) {
      console.error("Audio play failed:", err);
      return false;
    }
  }, []);

  const playMutedMusicFallback = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return false;

    try {
      audio.muted = true;
      audio.volume = 1;
      await audio.play();
      setMusicAudible(false);
      return true;
    } catch {
      return false;
    }
  }, []);

  const unlockAudioFromGesture = useCallback(async () => {
    if (audioUnlockedRef.current) return;

    const ok = await playMusic();

    if (!ok) {
      await playMutedMusicFallback();
    }
  }, [playMusic, playMutedMusicFallback]);

  const handleSoundToggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    void unlockAudioFromGesture();

    const wantOn = audio.muted || audio.paused;
    if (wantOn) {
      audio.muted = false;
      void audio.play().then(
        () => setMusicAudible(true),
        () => { },
      );
    } else {
      audio.muted = true;
      setMusicAudible(false);
    }
  }, [unlockAudioFromGesture]);

  useEffect(() => {
    const handler = () => {
      void unlockAudioFromGesture();
    };

    document.addEventListener("pointerdown", handler, { capture: true, passive: true });
    document.addEventListener("touchstart", handler, { capture: true, passive: true });

    return () => {
      document.removeEventListener("pointerdown", handler, true);
      document.removeEventListener("touchstart", handler, true);
    };
  }, [unlockAudioFromGesture]);

  useEffect(() => {
    // Let the gate artwork + logo load first, then warm the video and section images in the background.
    const t = window.setTimeout(preloadAssets, 600);
    return () => window.clearTimeout(t);
  }, []);

  const submitToGoogleSheet = async (payload: Record<string, string>) => {
    // Who the personal link was made for (e.g. "Mr. & Mrs. Perera"), saved alongside the response.
    const body = new URLSearchParams({ ...payload, invitedAs: guestName ?? "" });

    let response: Response;
    try {
      // URLSearchParams body = a "simple" CORS request, so Apps Script's JSON reply is readable.
      response = await fetch(googleScriptUrl, { method: "POST", body });
    } catch (err) {
      // Network/CORS hiccup after the request may already have been delivered: don't resend
      // (that would duplicate the row). Treat as sent, matching the previous behaviour.
      console.warn("Could not read RSVP service reply; assuming delivered.", err);
      return;
    }

    let result: { ok?: boolean; message?: string } = {};
    try {
      result = await response.json();
    } catch {
      throw new Error(`Unexpected reply from RSVP service (HTTP ${response.status})`);
    }
    if (!response.ok || !result.ok) {
      throw new Error(result.message || `RSVP service error (HTTP ${response.status})`);
    }
  };

  const handleRsvpSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!rsvpForm.name.trim()) {
      setRsvpStatus("error");
      return;
    }

    setRsvpStatus("sending");

    try {
      await submitToGoogleSheet({
        action: "rsvp",
        name: rsvpForm.name.trim(),
        place: rsvpForm.place.trim(),
        attending: rsvpForm.attending,
        guests: rsvpForm.attending === "yes" ? rsvpForm.guests : "0",
      });
      setRsvpStatus("success");
      setRsvpForm({ name: guestName ?? "", place: "", attending: "yes", guests: "1" });
    } catch {
      setRsvpStatus("error");
    }
  };

  const handleWishSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!wishForm.name.trim() || !wishForm.message.trim()) {
      setWishStatus("error");
      return;
    }

    setWishStatus("sending");

    try {
      await submitToGoogleSheet({
        action: "wish",
        name: wishForm.name.trim(),
        message: wishForm.message.trim(),
      });
      setWishStatus("success");
      setWishForm({ name: guestName ?? "", message: "" });
    } catch {
      setWishStatus("error");
    }
  };

  useEffect(() => {
    if (isOpened) {
      document.body.style.overflow = "auto";
    } else {
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpened]);

  return (
    <main
      className={`min-h-screen w-full bg-[#fbf4ee] transition-all duration-1000 ${isOpened
        ? "relative"
        : "h-[100dvh] overflow-hidden flex items-center justify-center"
        } relative font-montserrat scroll-smooth`}
    >
      <FloatingPetals />

      <AnimatePresence mode="wait">
        {!isOpened ? (
          introStage === "gate" ? (
            <motion.div
              key="invitation-gate"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.9 } }}
              className="fixed inset-0 z-[200] flex items-center justify-center overflow-hidden bg-[#efe6d2]"
            >
              {/* Blurred fill for wide screens */}
              <div
                className="absolute inset-0 scale-110 bg-cover bg-center blur-2xl opacity-70"
                style={{ backgroundImage: `url("${gateBackground}")` }}
              />
              <div className="absolute inset-0 bg-[#f5ecd9]/30" />

              {/* Arch artwork, kept at its true proportions */}
              <motion.div
                initial={{ scale: 1.04, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
                className="relative aspect-[941/1672] shadow-[0_0_80px_rgba(120,100,60,0.25)]"
                style={{ width: "min(100vw, calc(100dvh * 941 / 1672))" }}
              >
                <img
                  src={gateBackground}
                  fetchPriority="high"
                  decoding="async"
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover"
                />

                {/* Logo + button inside the arch opening */}
                <div className="absolute inset-x-[20%] top-[30%] bottom-[22%] z-10 flex flex-col items-center justify-center gap-[6%] text-center">
                  <motion.img
                    src={logoImage}
                    alt="Udara & Tharindu monogram"
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5, duration: 1.4, ease: "easeOut" }}
                    className="h-auto max-h-[70%] w-auto max-w-full object-contain drop-shadow-[0_4px_10px_rgba(120,90,30,0.18)]"
                  />

                  <motion.button
                    type="button"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.2, duration: 1 }}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      setIntroStage("video");
                      void unlockAudioFromGesture();
                    }}
                    className="relative shrink-0 overflow-hidden whitespace-nowrap rounded-full border border-[#d9bc72] bg-[linear-gradient(135deg,#5f7553_0%,#43573a_100%)] px-6 py-3 shadow-[0_10px_28px_rgba(60,75,50,0.35)] sm:px-8 sm:py-3.5"
                  >
                    <span className="pointer-events-none absolute inset-[3px] rounded-full border border-[#d9bc72]/50" />
                    <motion.span
                      className="pointer-events-none absolute inset-y-0 left-[-40%] w-[35%] skew-x-[-18deg] bg-gradient-to-r from-transparent via-white/30 to-transparent"
                      animate={{ left: ["-40%", "140%"] }}
                      transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 1.6, ease: "easeInOut" }}
                    />
                    <span className="relative font-cinzel text-xs font-bold uppercase tracking-[0.25em] text-[#fbf1d6] sm:text-sm">
                      View Invitation
                    </span>
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          ) : (
          <motion.div
            key="video-intro"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 1 } }}
            className="fixed inset-0 z-[200] bg-black flex items-center justify-center overflow-hidden"
          >
            <video
              autoPlay
              muted
              playsInline
              preload="auto"
              poster={introPoster}
              onEnded={() => {
                setIsOpened(true);
                void unlockAudioFromGesture();
              }}
              className="absolute inset-0 w-full h-full object-cover"
            >
              <source src={introVideo} type="video/mp4" />
            </video>

            <div className="absolute inset-0 z-10 bg-black/5" />

            <motion.button
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 0.8 }}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                setIsOpened(true);
                void unlockAudioFromGesture();
              }}
              className="absolute z-20 inline-flex items-center gap-2 rounded-full border border-[#d9bc72]/80 bg-[#fbf4ee]/85 px-5 py-2.5 font-cinzel text-[11px] font-bold uppercase tracking-[0.25em] text-[#6e4a47] shadow-[0_8px_24px_rgba(0,0,0,0.25)] backdrop-blur-md transition-colors hover:bg-[#fbf4ee]"
              style={{
                right: "max(1.25rem, env(safe-area-inset-right))",
                bottom: "max(1.5rem, env(safe-area-inset-bottom))",
              }}
            >
              Skip Intro
              <span aria-hidden className="text-sm leading-none">›</span>
            </motion.button>
          </motion.div>
          )
        ) : (
          <motion.div
            key="website-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="website-shell relative z-20 w-full"
            onPointerDownCapture={() => {
              void unlockAudioFromGesture();
            }}
            onTouchStartCapture={() => {
              void unlockAudioFromGesture();
            }}
          >
            <motion.button
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              onClick={() => {
                setIntroStage("gate");
                setIsOpened(false);
              }}
              className="fixed top-6 right-6 z-50 bg-white/80 backdrop-blur-md p-3 rounded-full shadow-lg border border-theme-100 text-theme-800 hover:bg-theme-50 transition-colors"
            >
              <div className="flex flex-col items-center">
                <div className="text-[8px] uppercase tracking-widest font-bold">Close</div>
              </div>
            </motion.button>

            <section className="relative z-10 flex h-[100dvh] min-h-[560px] w-full items-center justify-center overflow-hidden bg-[#eef0f4]">
              {/* Artwork fills the whole hero */}
              <img src={heroBackground} alt="" decoding="async" className="absolute inset-0 h-full w-full object-cover object-center" />

              {/* Text box sized like the artwork at screen height, so text lines up with the parchment arch */}
              <div
                className="@container relative h-full shrink-0 aspect-[941/1672]"
                style={{ maxWidth: "none" }}
              >
                <motion.div
                  initial="hidden"
                  animate="show"
                  variants={{ hidden: {}, show: { transition: { staggerChildren: 0.16, delayChildren: 0.2 } } }}
                  className="@container absolute inset-x-[max(10%,calc(50%-50vw+6vw))] top-[17%] flex flex-col items-center text-center"
                >
                  {[
                    <p key="reader" className="font-couple text-[8.4cqw] leading-[1.2] text-[#a8823a] [text-shadow:0_1px_0_rgba(255,250,235,0.9)]">
                      Dearest Gentle Reader,
                    </p>,

                    <div key="rule1" className="mt-[0.5cqw] flex items-center gap-[1.5cqw] text-[#b8933f]">
                      <span className="h-px w-[16cqw] bg-gradient-to-r from-transparent to-[#b8933f]" />
                      <span className="text-[2.6cqw] leading-none">❦</span>
                      <span className="h-px w-[16cqw] bg-gradient-to-l from-transparent to-[#b8933f]" />
                    </div>,

                    <p key="intro" className="mt-[3cqw] font-serif text-[4.4cqw] italic leading-snug text-[#2f3340]">
                      With great joy, we announce the wedding of
                    </p>,

                    <h1 key="names" className="mt-[1cqw] whitespace-nowrap font-couple text-[11cqw] leading-[1.25] text-[#a8823a] [text-shadow:0_1px_0_rgba(255,250,235,0.9),0_3px_10px_rgba(168,130,58,0.25)]">
                      Udara <span className="text-[8cqw]">&amp;</span> Tharindu
                    </h1>,

                    <div key="rule2" className="mt-[0.5cqw] flex items-center gap-[1.5cqw] text-[#b8933f]">
                      <span className="h-px w-[10cqw] bg-gradient-to-r from-transparent to-[#b8933f]" />
                      <span className="text-[2.4cqw] leading-none">✦</span>
                      <span className="h-px w-[10cqw] bg-gradient-to-l from-transparent to-[#b8933f]" />
                    </div>,

                    <p key="day" className="mt-[3cqw] font-cinzel text-[3.4cqw] font-bold tracking-[0.5em] text-[#2f3340]">
                      WEDNESDAY
                    </p>,

                    <div key="date" className="mt-[2cqw] grid w-[76cqw] grid-cols-[1fr_auto_1fr] items-center">
                      <span className="border-y border-[#b8933f] py-[1.2cqw] font-cinzel text-[3.4cqw] font-bold tracking-[0.18em] text-[#2f3340]">JULY</span>
                      <span className="mx-[1.5cqw] rounded-[2cqw] border border-[#b8933f] px-[3cqw] py-[1cqw] font-serif text-[11cqw] leading-none text-[#a8823a] shadow-[inset_0_0_0_0.6cqw_rgba(255,250,240,0.9),inset_0_0_0_0.8cqw_rgba(184,147,63,0.6)]">07</span>
                      <span className="border-y border-[#b8933f] py-[1.2cqw] font-cinzel text-[3.4cqw] font-bold tracking-[0.18em] text-[#2f3340]">2027</span>
                    </div>,

                    <p key="time" className="mt-[3.5cqw] font-cinzel text-[4cqw] font-bold text-[#a8823a]">
                      From 8.30 a.m to 4.00 p.m
                    </p>,

                    <p key="poruwa" className="mt-[0.5cqw] font-serif text-[3.6cqw] italic text-[#2f3340]">
                      (Poruwa Ceremony at 10.30 a.m)
                    </p>,

                    <div key="rule3" className="mt-[2cqw] flex items-center gap-[1.5cqw] text-[#b8933f]">
                      <span className="h-px w-[14cqw] bg-gradient-to-r from-transparent to-[#b8933f]" />
                      <span className="text-[2.4cqw] leading-none">❦</span>
                      <span className="h-px w-[14cqw] bg-gradient-to-l from-transparent to-[#b8933f]" />
                    </div>,

                    <p key="venue" className="mt-[2cqw] font-cinzel text-[3.6cqw] tracking-[0.22em] text-[#2f3340]">
                      THE BARN HOUSE <span className="text-[#b8933f]">·</span> PANADURA
                    </p>,
                  ].map((child) => (
                    <motion.div
                      key={child.key}
                      variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { duration: 1.1, ease: [0.16, 1, 0.3, 1] } } }}
                      className="flex justify-center"
                    >
                      {child}
                    </motion.div>
                  ))}
                </motion.div>
              </div>
            </section>

            <section className="relative z-10 flex w-full items-center justify-center overflow-hidden bg-[#f8ebe2] max-sm:min-h-[100dvh] sm:px-4 sm:py-16 md:py-24">
              {/* Pink floral invitation card: full width on phones, shown whole (no cropping or stretching) */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                className="@container relative aspect-[999/1575] w-full overflow-hidden sm:max-w-[520px] sm:shadow-[0_30px_70px_-20px_rgba(142,95,92,0.35)]"
              >
                <img src={invitationCard} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" aria-hidden />

                <div className="absolute inset-x-[16%] top-[22%] bottom-[21%] flex flex-col items-center justify-center text-center">
                  <h3 className="font-couple text-[12.5cqw] leading-[1.2] text-[#8e5f5c] [text-shadow:0_2px_6px_rgba(142,95,92,0.15)]">Udara</h3>
                  <p className="mt-[1cqw] font-serif text-[3.3cqw] leading-snug text-[#5e4a47]">
                    Beloved daughter of<br />Mr. Sarath Pinnaduwa &amp; Mrs. Anoma Hettiarachchi
                  </p>

                  <span className="my-[2.5cqw] font-serif text-[7cqw] italic leading-none text-[#b8933f]">&amp;</span>

                  <h3 className="font-couple text-[12.5cqw] leading-[1.2] text-[#8e5f5c] [text-shadow:0_2px_6px_rgba(142,95,92,0.15)]">Tharindu</h3>
                  <p className="mt-[1cqw] font-serif text-[3.3cqw] leading-snug text-[#5e4a47]">
                    Beloved son of<br />Mr. Sarath Wickramasinghe &amp; Mrs. Ramyalatha Ranasinghe
                  </p>
                </div>
              </motion.div>
            </section>



            <CountdownTimer />

            <section className="relative overflow-hidden bg-[linear-gradient(180deg,#f8ece4_0%,#f3e2da_50%,#f8ece4_100%)] px-4 py-20 md:py-28">
              {/* soft candle-light glow */}
              <div className="pointer-events-none absolute left-1/2 top-0 h-[40rem] w-[40rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,248,236,0.9)_0%,transparent_65%)]" />

              {/* Section heading */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1 }}
                className="relative z-10 mx-auto mb-10 text-center md:mb-14"
              >
                <p className="font-cinzel text-[11px] font-bold tracking-[0.5em] text-[#a8823a] md:text-xs">THE CELEBRATION</p>
                <h2 className="mt-3 font-couple text-5xl leading-[1.25] text-[#8e5f5c] md:text-7xl">Where Our Story Continues</h2>
                <div className="mt-4 flex items-center justify-center gap-3 text-[#b8933f]">
                  <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#b8933f]" />
                  <span className="text-sm">❦</span>
                  <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#b8933f]" />
                </div>
              </motion.div>

              <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
                {/* Floral parchment scroll with the venue details */}
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                  className="@container relative mx-auto aspect-[1087/1447] w-full max-w-[500px] drop-shadow-[0_25px_35px_rgba(142,95,92,0.25)]"
                >
                  <img src={venueScroll} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-contain" aria-hidden />

                  <div className="absolute inset-x-[17%] top-[33%] bottom-[26%] flex flex-col items-center justify-center text-center">
                    <p className="font-cinzel text-[2.6cqw] font-bold tracking-[0.45em] text-[#a8823a]">THE VENUE</p>
                    <h3 className="mt-[1.5cqw] font-cinzel text-[6.2cqw] font-bold leading-tight tracking-[0.06em] text-[#5e3c3a]">
                      The Barn House
                    </h3>
                    <p className="font-couple text-[8cqw] leading-[1.3] text-[#8e5f5c]">Panadura</p>

                    <div className="my-[2cqw] flex items-center gap-[2cqw] text-[#b8933f]">
                      <span className="h-px w-[9cqw] bg-[#b8933f]/70" />
                      <span className="text-[2.2cqw]">✦</span>
                      <span className="h-px w-[9cqw] bg-[#b8933f]/70" />
                    </div>

                    <p className="font-cinzel text-[2.9cqw] font-bold tracking-[0.2em] text-[#2f3340]">WEDNESDAY · 07 JULY 2027</p>
                    <p className="mt-[1.2cqw] font-cinzel text-[3.3cqw] font-bold text-[#a8823a]">From 8.30 a.m to 4.00 p.m</p>
                    <p className="font-serif text-[3.4cqw] italic text-[#5e4a47]">(Poruwa Ceremony at 10.30 a.m)</p>

                    <button
                      onClick={() =>
                        window.open("https://www.google.com/maps/search/?api=1&query=The+Barn+House+Panadura", "_blank")
                      }
                      className="group relative mt-[3cqw] inline-flex items-center gap-[1.5cqw] overflow-hidden rounded-full border border-[#d9bc72] bg-[linear-gradient(135deg,#9b6a66_0%,#7d4f4c_100%)] px-[5cqw] py-[1.8cqw] text-[2.5cqw] font-bold uppercase tracking-[0.25em] text-[#fbf1e6] shadow-[0_8px_20px_rgba(125,79,76,0.35)] transition-transform hover:scale-[1.03]"
                    >
                      <span className="pointer-events-none absolute inset-[2px] rounded-full border border-[#e9cf8f]/50" />
                      <MapPin className="relative h-[3cqw] w-[3cqw] transition-transform group-hover:-translate-y-0.5" />
                      <span className="relative">Get Directions</span>
                    </button>
                  </div>
                </motion.div>

                {/* Map in an arched, Regency-window gold frame */}
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.2, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                  className="relative mx-auto aspect-[3/4] w-full max-w-[420px] rounded-t-[999px] bg-[linear-gradient(160deg,#e9cf8f,#b8933f_45%,#e9cf8f)] p-[6px] shadow-[0_30px_60px_-20px_rgba(142,95,92,0.45)]"
                >
                  <div className="h-full w-full rounded-t-[999px] bg-[#fbf4ee] p-[6px]">
                    <div className="relative h-full w-full overflow-hidden rounded-t-[999px] border border-[#b8933f]/60">
                      <iframe
                        title="Map to The Barn House, Panadura"
                        src="https://maps.google.com/maps?q=The%20Barn%20House,%20Panadura&t=&z=16&ie=UTF8&iwloc=&output=embed"
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        allowFullScreen
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        className="h-full w-full sepia-[0.35] saturate-[0.8] transition-all duration-700 hover:sepia-0 hover:saturate-100"
                      />
                    </div>
                  </div>
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-2xl text-[#b8933f] drop-shadow">♛</span>
                </motion.div>
              </div>
            </section>

            {/* ============================ R.S.V.P ============================ */}
            <section className="relative overflow-hidden bg-[linear-gradient(180deg,#f8ece4_0%,#fbf4ee_100%)] px-4 py-20 md:py-28">
              <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#f3d1cc]/40 blur-3xl" />
              <div className="pointer-events-none absolute -right-24 bottom-10 h-72 w-72 rounded-full bg-[#e9cf8f]/25 blur-3xl" />

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1 }}
                className="relative z-10 mx-auto mb-10 max-w-xl text-center"
              >
                <p className="font-cinzel text-[11px] font-bold tracking-[0.5em] text-[#a8823a] md:text-xs">R · S · V · P</p>
                <h2 className="mt-3 font-couple text-5xl leading-[1.25] text-[#8e5f5c] md:text-7xl">Kindly Reply</h2>
                <div className="mt-3 flex items-center justify-center gap-3 text-[#b8933f]">
                  <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#b8933f]" />
                  <span className="text-sm">❦</span>
                  <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#b8933f]" />
                </div>
                <p className="mt-4 font-serif text-lg italic text-[#5e4a47] md:text-xl">
                  The pleasure of your company would make our day complete.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 mx-auto w-full max-w-lg"
              >
                {/* wax-seal monogram */}
                <div className="absolute -top-9 left-1/2 z-20 flex h-[72px] w-[72px] -translate-x-1/2 items-center justify-center rounded-full border-2 border-[#e9cf8f] bg-[radial-gradient(circle_at_35%_30%,#b77b76_0%,#8e5f5c_55%,#6e4441_100%)] shadow-[0_8px_20px_rgba(110,68,65,0.4)]">
                  <span className="font-couple text-3xl leading-none text-[#fbf1e6]">U&amp;T</span>
                </div>

                <div className="rounded-[28px] bg-[linear-gradient(160deg,#e9cf8f,#b8933f_45%,#e9cf8f)] p-[1.5px] shadow-[0_30px_70px_-20px_rgba(142,95,92,0.4)]">
                  <div className="relative rounded-[27px] bg-[#fffaf4] px-6 pb-10 pt-14 sm:px-10">
                    <div className="pointer-events-none absolute inset-3 rounded-[20px] border border-[#b8933f]/30" />

                    <form className="relative space-y-7" onSubmit={handleRsvpSubmit}>
                      <div>
                        <label htmlFor="rsvp-name" className="mb-2 block font-cinzel text-[11px] font-bold tracking-[0.3em] text-[#a8823a]">NAME(S)</label>
                        <input
                          id="rsvp-name"
                          type="text"
                          placeholder="Your name"
                          value={rsvpForm.name}
                          onChange={(e) => {
                            setRsvpStatus("idle");
                            setRsvpForm((prev) => ({ ...prev, name: e.target.value }));
                          }}
                          className="w-full rounded-xl border border-[#e3cfc4] bg-white/80 px-4 py-3 font-serif text-xl italic text-[#5e3c3a] placeholder:text-[#c9a19a] transition focus:border-[#b8933f] focus:outline-none focus:ring-2 focus:ring-[#e9cf8f]/50"
                          required
                        />
                      </div>

                      <div>
                        <label htmlFor="rsvp-place" className="mb-2 block font-cinzel text-[11px] font-bold tracking-[0.3em] text-[#a8823a]">AREA / CITY</label>
                        <input
                          id="rsvp-place"
                          type="text"
                          placeholder="Where are you coming from?"
                          value={rsvpForm.place}
                          onChange={(e) => {
                            setRsvpStatus("idle");
                            setRsvpForm((prev) => ({ ...prev, place: e.target.value }));
                          }}
                          className="w-full rounded-xl border border-[#e3cfc4] bg-white/80 px-4 py-3 font-serif text-xl italic text-[#5e3c3a] placeholder:text-[#c9a19a] transition focus:border-[#b8933f] focus:outline-none focus:ring-2 focus:ring-[#e9cf8f]/50"
                          required
                        />
                      </div>

                      <fieldset>
                        <legend className="mb-3 block font-cinzel text-[11px] font-bold tracking-[0.3em] text-[#a8823a]">WILL YOU ATTEND?</legend>
                        <div className="grid grid-cols-2 gap-3">
                          {[
                            { value: "yes", label: "Joyfully Accepts", icon: "♥" },
                            { value: "no", label: "Regretfully Declines", icon: "✉" },
                          ].map((opt) => {
                            const active = rsvpForm.attending === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                aria-pressed={active}
                                onClick={() => {
                                  setRsvpStatus("idle");
                                  setRsvpForm((prev) => ({ ...prev, attending: opt.value }));
                                }}
                                className={`flex flex-col items-center gap-1 rounded-2xl border px-3 py-4 font-serif text-lg italic leading-tight transition ${active
                                  ? "border-[#b8933f] bg-[linear-gradient(135deg,#9b6a66,#7d4f4c)] text-[#fbf1e6] shadow-[0_8px_20px_rgba(125,79,76,0.3)]"
                                  : "border-[#e3cfc4] bg-white/70 text-[#7a5a57] hover:border-[#b8933f]"
                                  }`}
                              >
                                <span className={`text-base not-italic ${active ? "text-[#f6e3b4]" : "text-[#c9a19a]"}`}>{opt.icon}</span>
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </fieldset>

                      {rsvpForm.attending === "yes" && (
                        <div>
                          <p className="mb-3 font-cinzel text-[11px] font-bold tracking-[0.3em] text-[#a8823a]">NUMBER OF GUESTS</p>
                          <div className="flex items-center justify-center gap-6">
                            <button
                              type="button"
                              aria-label="Fewer guests"
                              disabled={rsvpForm.guests === "1"}
                              onClick={() => {
                                setRsvpStatus("idle");
                                setRsvpForm((prev) => ({ ...prev, guests: String(Math.max(1, Number(prev.guests) - 1)) }));
                              }}
                              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#b8933f] text-2xl text-[#8e5f5c] transition hover:bg-[#f6ecd3] disabled:opacity-30"
                            >
                              −
                            </button>
                            <div className="min-w-[6rem] text-center">
                              <span className="font-serif text-5xl leading-none text-[#8e5f5c]">{rsvpForm.guests}</span>
                              <p className="font-serif text-sm italic text-[#7a5a57]">{rsvpForm.guests === "1" ? "guest" : "guests"}</p>
                            </div>
                            <button
                              type="button"
                              aria-label="More guests"
                              disabled={rsvpForm.guests === "6"}
                              onClick={() => {
                                setRsvpStatus("idle");
                                setRsvpForm((prev) => ({ ...prev, guests: String(Math.min(6, Number(prev.guests) + 1)) }));
                              }}
                              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#b8933f] text-2xl text-[#8e5f5c] transition hover:bg-[#f6ecd3] disabled:opacity-30"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      )}

                      {(rsvpStatus === "success" || rsvpStatus === "error") && (
                        <p
                          role="status"
                          className={`rounded-xl px-4 py-3 text-center font-serif text-lg italic ${rsvpStatus === "success" ? "bg-[#f3e6d0] text-[#6e4a47]" : "bg-red-50 text-red-600"}`}
                        >
                          {rsvpStatus === "success"
                            ? "Thank you! Your reply has been received with gratitude."
                            : "Something went wrong. Please try again."}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={rsvpStatus === "sending"}
                        className="relative w-full overflow-hidden rounded-full border border-[#d9bc72] bg-[linear-gradient(135deg,#9b6a66_0%,#7d4f4c_100%)] py-4 font-cinzel text-xs font-bold tracking-[0.3em] text-[#fbf1e6] shadow-[0_10px_24px_rgba(125,79,76,0.35)] transition hover:brightness-110 disabled:opacity-70"
                      >
                        <span className="pointer-events-none absolute inset-[3px] rounded-full border border-[#e9cf8f]/50" />
                        <span className="relative">{rsvpStatus === "sending" ? "SENDING…" : "SEND MY REPLY"}</span>
                      </button>
                    </form>
                  </div>
                </div>
              </motion.div>
            </section>

            {/* ============================ WISHES ============================ */}
            <section className="relative overflow-hidden bg-[linear-gradient(180deg,#fbf4ee_0%,#f3e2da_100%)] px-4 py-20 md:py-28">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1 }}
                className="relative z-10 mx-auto mb-10 max-w-xl text-center"
              >
                <p className="font-cinzel text-[11px] font-bold tracking-[0.5em] text-[#a8823a] md:text-xs">A NOTE FOR THE COUPLE</p>
                <h2 className="mt-3 font-couple text-5xl leading-[1.25] text-[#8e5f5c] md:text-7xl">Words of Love</h2>
                <div className="mt-3 flex items-center justify-center gap-3 text-[#b8933f]">
                  <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#b8933f]" />
                  <span className="text-sm">❦</span>
                  <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#b8933f]" />
                </div>
                <p className="mt-4 font-serif text-lg italic leading-relaxed text-[#5e4a47] md:text-xl">
                  Your presence is the greatest gift of all. Should you wish to leave us a few words, we shall treasure them always.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 40, rotate: -1 }}
                whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 mx-auto w-full max-w-xl"
              >
                {/* letter paper */}
                <div className="relative rounded-[6px] border border-[#e3cfc4] bg-[#fffaf4] px-6 py-10 shadow-[0_30px_60px_-20px_rgba(142,95,92,0.35)] sm:px-12">
                  <div className="pointer-events-none absolute inset-2 rounded-[4px] border border-double border-[#b8933f]/50 [border-width:3px]" />
                  <span className="pointer-events-none absolute left-4 top-3 text-xl text-[#c9a19a]">❧</span>
                  <span className="pointer-events-none absolute bottom-3 right-4 rotate-180 text-xl text-[#c9a19a]">❧</span>

                  <form className="relative space-y-6" onSubmit={handleWishSubmit}>
                    <p className="font-couple text-3xl text-[#8e5f5c]">Dearest Udara &amp; Tharindu,</p>

                    <textarea
                      rows={5}
                      aria-label="Your message"
                      placeholder="Write your wishes here…"
                      value={wishForm.message}
                      onChange={(e) => {
                        setWishStatus("idle");
                        setWishForm((prev) => ({ ...prev, message: e.target.value }));
                      }}
                      className="w-full resize-none bg-[repeating-linear-gradient(transparent,transparent_35px,rgba(201,161,154,0.45)_35px,rgba(201,161,154,0.45)_36px)] bg-transparent px-1 font-serif text-xl italic leading-[36px] text-[#5e3c3a] placeholder:text-[#c9a19a] focus:outline-none"
                      required
                    />

                    <div className="flex flex-col items-end">
                      <span className="font-serif text-lg italic text-[#7a5a57]">With love,</span>
                      <input
                        type="text"
                        aria-label="Your name"
                        placeholder="Your name"
                        value={wishForm.name}
                        onChange={(e) => {
                          setWishStatus("idle");
                          setWishForm((prev) => ({ ...prev, name: e.target.value }));
                        }}
                        className="mt-1 w-full max-w-[16rem] border-b border-[#c9a19a] bg-transparent px-1 py-1 text-right font-couple text-3xl text-[#8e5f5c] placeholder:font-serif placeholder:text-lg placeholder:italic placeholder:text-[#c9a19a] focus:border-[#b8933f] focus:outline-none"
                        required
                      />
                    </div>

                    {(wishStatus === "success" || wishStatus === "error") && (
                      <p
                        role="status"
                        className={`rounded-xl px-4 py-3 text-center font-serif text-lg italic ${wishStatus === "success" ? "bg-[#f3e6d0] text-[#6e4a47]" : "bg-red-50 text-red-600"}`}
                      >
                        {wishStatus === "success" ? "Your wishes have been sealed and sent. Thank you!" : "Something went wrong. Please try again."}
                      </p>
                    )}

                    <div className="flex justify-center pt-2">
                      <button
                        type="submit"
                        disabled={wishStatus === "sending"}
                        className="relative overflow-hidden rounded-full border border-[#d9bc72] bg-[linear-gradient(135deg,#9b6a66_0%,#7d4f4c_100%)] px-10 py-4 font-cinzel text-xs font-bold tracking-[0.3em] text-[#fbf1e6] shadow-[0_10px_24px_rgba(125,79,76,0.35)] transition hover:brightness-110 disabled:opacity-70"
                      >
                        <span className="pointer-events-none absolute inset-[3px] rounded-full border border-[#e9cf8f]/50" />
                        <span className="relative">{wishStatus === "sending" ? "SENDING…" : "SEAL & SEND"}</span>
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            </section>

            {/* ============================ FOOTER ============================ */}
            <footer className="relative overflow-hidden bg-[radial-gradient(ellipse_at_50%_0%,#4a5d83_0%,#2f3b55_55%,#232c40_100%)] px-6 pb-10 pt-20 text-center md:pt-24">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#e9cf8f] to-transparent" />
              <div className="pointer-events-none absolute inset-4 rounded-[18px] border border-[#e9cf8f]/25 md:inset-6" />

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1.2 }}
                className="relative z-10 mx-auto flex max-w-2xl flex-col items-center"
              >
                <img src={logoImage} alt="Udara & Tharindu monogram" loading="lazy" className="h-28 w-auto drop-shadow-[0_6px_14px_rgba(0,0,0,0.35)] md:h-32" />

                <p className="mt-6 font-cinzel text-[11px] font-bold tracking-[0.5em] text-[#e9cf8f] md:text-xs">WITH HEARTFELT GRATITUDE</p>

                <h2 className="mt-3 font-couple text-5xl leading-[1.3] text-[#f6e3b4] [text-shadow:0_2px_12px_rgba(0,0,0,0.35)] md:text-7xl">
                  Udara <span className="text-4xl text-[#f3d1cc] md:text-5xl">&amp;</span> Tharindu
                </h2>

                <div className="mt-4 flex items-center gap-3 text-[#e9cf8f]">
                  <span className="h-px w-14 bg-gradient-to-r from-transparent to-[#e9cf8f]" />
                  <span className="text-sm">✦</span>
                  <span className="h-px w-14 bg-gradient-to-l from-transparent to-[#e9cf8f]" />
                </div>

                <p className="mt-4 font-serif text-lg italic text-[#f3ece0]">
                  Wednesday, 07 July 2027 · The Barn House, Panadura
                </p>
                <p className="mt-2 font-serif text-base italic text-[#cfd6e6]">
                  “Two hearts, one story — and you are a part of it.”
                </p>
              </motion.div>

              <div className="relative z-10 mx-auto mt-14 flex max-w-md flex-col items-center gap-3 border-t border-[#e9cf8f]/30 pt-6">
                <p className="font-cinzel text-[10px] tracking-[0.35em] text-[#f3ece0]/90">© 2027 UDARA &amp; THARINDU · ALL RIGHTS RESERVED</p>
                <a
                  href="https://wa.me/94707819074"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 font-cinzel text-[10px] tracking-[0.3em] text-[#e9cf8f] transition hover:text-white"
                >
                  <span>DESIGNED BY INVITEMINT</span>
                  <span className="h-1 w-1 rounded-full bg-[#e9cf8f]" />
                  <span>CONTACT US</span>
                </a>
              </div>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>

      <audio
        ref={audioRef}
        src={backgroundMusic}
        loop
        preload="metadata"
        playsInline
        className="sr-only"
        aria-hidden
      />

      <motion.button
        type="button"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        onClick={() => handleSoundToggle()}
        aria-pressed={musicAudible}
        aria-label={musicAudible ? "Mute background music" : "Unmute background music"}
        className="fixed bottom-6 left-6 z-[120] flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#8e5f5c] bg-white/95 text-[#8e5f5c] shadow-[0_0_0_4px_rgba(197,160,89,0.2),0_10px_36px_-6px_rgba(135,147,122,0.45)] backdrop-blur-md touch-manipulation transition-[transform,box-shadow] hover:scale-[1.05] hover:shadow-[0_0_0_5px_rgba(197,160,89,0.28),0_14px_44px_-6px_rgba(135,147,122,0.5)] active:scale-[0.96] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8e5f5c] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fbf4ee]"
      >
        {musicAudible ? <Volume2 className="h-6 w-6" strokeWidth={2} /> : <VolumeX className="h-6 w-6" strokeWidth={2} />}
      </motion.button>

      <style
        dangerouslySetInnerHTML={{
          __html: `
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow linear infinite;
        }
        ::-webkit-scrollbar {
          width: 8px;
        }
        ::-webkit-scrollbar-track {
          background: #c9a19a33;
        }
        ::-webkit-scrollbar-thumb {
          background: #8e5f5c66;
          border-radius: 10px;
        }
      `,
        }}
      />
      <AnimatePresence>
        {isAccommodationOpen && (
          <AccommodationModal
            isOpen={isAccommodationOpen}
            onClose={() => setIsAccommodationOpen(false)}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
