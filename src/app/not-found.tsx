import Link from "next/link";
import { Cta } from "@/components/ui/Cta";
import styles from "./not-found.module.scss";

export default function NotFound() {
  return (
    <div className={`shell ${styles.nf}`}>
      <p className="kicker">Error 404</p>
      <h1 className={`serif ${styles.nf__title}`}>
        This page went <span className="italic">off-mic.</span>
      </h1>
      <p className={styles.nf__lede}>
        The link may be old or mistyped. Try the work archive or head back home.
      </p>
      <div className={styles.nf__actions}>
        <Cta href="/">Back home</Cta>
        <Cta href="/work" variant="ghost">
          Browse work
        </Cta>
      </div>
      <p className={styles.nf__help}>
        Or email <Link href="mailto:sandcreativestudios@gmail.com">sandcreativestudios@gmail.com</Link>
      </p>
    </div>
  );
}
