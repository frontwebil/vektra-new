import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { CONTACT } from "@/lib/content";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Cookies",
  description: "Які cookies і схожі технології використовує сайт Vektra Agency.",
  path: "/cookies",
});

export default function CookiesPage() {
  return (
    <LegalPage
      label="Cookies"
      crumb="Cookies"
      lines={[{ t: "Політика" }, { t: "cookies", dim: true }]}
      updated="23 грудня 2026"
    >
      <p>
        Cookies — це невеликі файли, які сайт зберігає у вашому браузері. Ми намагаємося обходитися без них, тому на сайті{" "}
        <strong>vektra.agency</strong> їх майже немає.
      </p>

      <h2>Що ми не використовуємо</h2>
      <p>
        На публічних сторінках сайту немає рекламних cookies, пікселів соцмереж, Google Analytics чи інших сторонніх
        лічильників. Тому сайт і не показує банер зі згодою на cookies.
      </p>

      <h2>Що ми використовуємо</h2>
      <h3>Сховище сесії браузера</h3>
      <p>
        Щоб не рахувати одне відвідування двічі, коли ви оновлюєте сторінку, сайт тимчасово зберігає час останнього перегляду
        сторінки в сесійному сховищі браузера (sessionStorage). Ці дані не передаються нам і зникають, коли ви закриваєте
        вкладку.
      </p>
      <h3>Технічна cookie адмін-панелі</h3>
      <p>
        Cookie <code>vektra_admin_session</code> встановлюється тільки після входу в адмін-панель сайту і потрібна, щоб
        команда Vektra залишалася авторизованою. Відвідувачам сайту вона не встановлюється.
      </p>

      <h2>Як керувати cookies</h2>
      <p>
        Ви можете переглянути й видалити cookies та дані сайтів у налаштуваннях свого браузера. Сайт працюватиме й без них.
      </p>

      <h2>Статистика відвідувань</h2>
      <p>
        Статистику відвідувань сайт рахує на сервері, без cookies. Що саме записується і скільки зберігається, описано в{" "}
        <Link href="/privacy">Політиці конфіденційності</Link>. Питання — на{" "}
        <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
      </p>
    </LegalPage>
  );
}
