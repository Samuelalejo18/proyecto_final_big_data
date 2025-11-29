import { Component, ElementRef, Renderer2 } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-home',
  imports: [RouterModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {

  constructor(
    private el: ElementRef,
    private renderer: Renderer2
  ) {}

  ngAfterViewInit() {
    this.setupScrollButton();
    this.setupCounters();
    this.setupRevealAnimations();
    this.setupTaxiParallax();
    this.animateCountersIfVisible();
  }

  // === Botón scroll suave ===
  private setupScrollButton() {
    const scrollBtn = this.el.nativeElement.querySelector("#scrollToFeatures");
    if (scrollBtn) {
      scrollBtn.addEventListener("click", () => {
        const section = this.el.nativeElement.querySelector("#features");
        if (section) {
          section.scrollIntoView({ behavior: "smooth" });
        }
      });
    }
  }

  // === Contadores ===
  private countersAnimated = false;

  private setupCounters() {
    window.addEventListener("scroll", () => this.animateCountersIfVisible());
  }

  private animateCountersIfVisible() {
    if (this.countersAnimated) return;

    const hero = this.el.nativeElement.querySelector(".hero");
    if (!hero) return;

    const rect = hero.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      this.countersAnimated = true;

      const counters = this.el.nativeElement.querySelectorAll(".metric-number");

      counters.forEach((counter: HTMLElement) => {
        const target = parseInt(counter.getAttribute("data-target") || "0", 10);
        let current = 0;
        const duration = 1200;
        const start = performance.now();

        const update = (now: number) => {
          const progress = Math.min((now - start) / duration, 1);
          const value = Math.floor(target * progress);
          counter.textContent = target > 1000 ? value.toLocaleString() : String(value);
          if (progress < 1) requestAnimationFrame(update);
        };

        requestAnimationFrame(update);
      });
    }
  }

  // === Reveal animado con IntersectionObserver ===
  private setupRevealAnimations() {
    const revealElements = this.el.nativeElement.querySelectorAll(
      ".reveal, .timeline-step, .team-card, .cta-box"
    );

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.renderer.addClass(entry.target, "visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    revealElements.forEach((el: HTMLElement) => observer.observe(el));
  }

  // === Movimiento taxi parallax ===
  private setupTaxiParallax() {
    const taxis = this.el.nativeElement.querySelectorAll(".taxi");

    window.addEventListener("scroll", () => {
      const scrollY = window.scrollY;
      taxis.forEach((taxi: HTMLElement, index: number) => {
        const factor = 0.03 + index * 0.02;
        const offset = Math.sin(scrollY * factor) * 10;
        this.renderer.setStyle(taxi, "transform", `translateY(${offset}px)`);
      });
    });
  }
}
