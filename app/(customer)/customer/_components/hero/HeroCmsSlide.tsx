"use client";

import { useRef, type PointerEvent } from "react";
import Link from "next/link";
import { ProductVisual } from "../ProductVisual";
import type { HeroHeadlineContent, HeroProductItem } from "./types";

interface HeroCmsSlideProps {
  headline: HeroHeadlineContent | null;
  heroItem: HeroProductItem | null;
  hasCarousel: boolean;
  hasProductCarousel: boolean;
  onSelectProduct: (product: HeroProductItem) => void;
  onPrevSlide: () => void;
  onNextSlide: () => void;
}

export function HeroCmsSlide({
  headline,
  heroItem,
  hasCarousel,
  hasProductCarousel,
  onSelectProduct,
  onPrevSlide,
  onNextSlide,
}: HeroCmsSlideProps) {
  const pointerStartX = useRef<number | null>(null);
  const suppressClick = useRef(false);

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pointerStartX.current = event.clientX;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    const startX = pointerStartX.current;
    pointerStartX.current = null;
    if (startX === null) return;

    const deltaX = event.clientX - startX;
    if (Math.abs(deltaX) < 40) return;

    suppressClick.current = true;
    if (deltaX < 0) onNextSlide();
    else onPrevSlide();
  };

  const handleProductClick = () => {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    if (heroItem) onSelectProduct(heroItem);
  };

  return (
    <div
      className={`grid h-full min-h-[280px] grid-cols-1 items-center gap-4 py-4 md:grid-cols-[1.15fr_0.85fr] md:gap-2 md:py-0 lg:min-h-[min(36vw,450px)] ${
        hasCarousel ? "pb-9 md:pb-8" : ""
      }`}
    >
      <div className="relative z-10 flex flex-col gap-3">
        <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#EAF4F8] px-2.5 py-1">
          <span className="h-1.5 w-1.5 rounded-full bg-[#0B70B8]" />
          <span className="text-[10px] font-semibold text-[#24487A] lg:text-[12px]">
            Garansi cold-chain 100% segar H+0
          </span>
        </div>

        <div className="space-y-1">
          <h1 className="max-w-[460px] whitespace-pre-line text-[34px] font-extrabold leading-[1.04] tracking-[-0.035em] text-[#17203A] lg:text-[44px]">
            {headline?.judul || "Sensasi Kelezatan\nAutentik & Segar\ndari Resep Pilihan\nSOJU"}
          </h1>
          {headline?.subJudul && (
            <p className="whitespace-pre-line text-[14px] font-semibold text-[#006C4A] lg:text-[16px]">
              {headline.subJudul}
            </p>
          )}
        </div>

        <p className="max-w-[54ch] whitespace-pre-line text-[12px] leading-[19px] text-[#50566A] lg:text-[14px] lg:leading-[22px]">
          {headline?.konten ||
            "Dibuat dari bahan pilihan segar tanpa pengawet sintetik, praktis disiapkan kapan saja untuk keluarga di rumah."}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/customer/menu"
            className="c-press inline-flex h-9 items-center justify-center rounded-full bg-[#00236F] px-5 text-[12px] font-semibold text-white lg:h-10 lg:text-[13px]"
          >
            Lihat Semua Menu
          </Link>
        </div>
      </div>

      {heroItem && (
        <div className="relative hidden h-[280px] items-center justify-center md:flex lg:h-[min(36vw,450px)]">
          <div className="relative h-[278px] w-[278px] lg:h-[min(36vw,450px)] lg:w-[min(36vw,450px)]">
            <div className="absolute inset-0 rounded-full bg-[linear-gradient(145deg,#F0D8E8_0%,#D9E7F7_48%,#A7E7DF_100%)] p-[9px] shadow-[0_18px_42px_rgba(44,74,150,0.14)]">
              <div className="h-full w-full rounded-full bg-[#FFF1D5] ring-[5px] ring-white" />
            </div>
            <button
              type="button"
              onClick={handleProductClick}
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              onPointerCancel={() => {
                pointerStartX.current = null;
              }}
              onTouchStart={(event) => event.stopPropagation()}
              onTouchEnd={(event) => event.stopPropagation()}
              onDragStart={(event) => event.preventDefault()}
              aria-label={`Pesan ${heroItem.namaBarang}`}
              className="group absolute left-1/2 top-1/2 z-10 h-[91%] w-[91%] -translate-x-1/2 -translate-y-1/2 touch-pan-y cursor-grab select-none overflow-hidden rounded-full active:cursor-grabbing"
            >
              <ProductVisual
                src={heroItem.gambar}
                alt={heroItem.namaBarang}
                eager
                className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
              />
            </button>
            {hasProductCarousel && (
              <>
                <button
                  type="button"
                  onClick={onPrevSlide}
                  aria-label="Produk sebelumnya"
                  className="c-press absolute -left-5 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#E6E8EF] bg-white text-[#1E3A8A] shadow-[0_4px_12px_rgba(23,32,58,0.12)] transition hover:border-[#B8C5E8] hover:bg-[#F7F9FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
                >
                  <span aria-hidden="true">‹</span>
                </button>
                <button
                  type="button"
                  onClick={onNextSlide}
                  aria-label="Produk berikutnya"
                  className="c-press absolute -right-5 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#E6E8EF] bg-white text-[#1E3A8A] shadow-[0_4px_12px_rgba(23,32,58,0.12)] transition hover:border-[#B8C5E8] hover:bg-[#F7F9FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
                >
                  <span aria-hidden="true">›</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
