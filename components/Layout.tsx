import Head from "next/head";
import { Anton, Inter } from "next/font/google";
import { MotionConfig } from "framer-motion";
import Header from "./Header";
import { ease } from "./Sections";

const display = Anton({ weight: "400", subsets: ["latin"], variable: "--display" });
const reading = Inter({ subsets: ["latin"], variable: "--reading" });

export default function Layout({ children }: { children: React.ReactNode }) {
    return (
        <MotionConfig reducedMotion="user" transition={{ ease, duration: 0.4 }}>
            <Head>
                <title>Maxim Rysanov</title>
                <meta
                    name="description"
                    content="Grammy nominated Ukrainian-British violist and conductor Maxim Rysanov has established himself as one of the worldʼs most vibrant and charismatic musicians. As a violist, he is principally known as a frequent guest of the crème of the international music scene, such as BBC Last Night of the Proms and the festivals of Edinburgh, Salzburg and Verbier."
                />
                <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
                <link rel="icon" href="/favicon.ico?v=mr" sizes="16x16 32x32 48x48 64x64" />
                <link rel="icon" href="/favicon.svg" type="image/svg+xml" sizes="any" />
                <link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180" />
            </Head>
            <div className={display.variable + " " + reading.variable + " site"}>
                <a className="skip" href="#main">Skip to content</a>
                <Header />
                <main id="main" tabIndex={-1}>{children}</main>
            </div>
        </MotionConfig>
    );
}
