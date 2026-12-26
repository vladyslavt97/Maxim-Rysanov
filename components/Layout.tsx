import Head from "next/head";
import { Anton, Inter } from "next/font/google";
import { MotionConfig } from "framer-motion";
import { intro } from "@/lib/biography.json";
import Header from "./Header";
import { ease } from "./Sections";

const display = Anton({ weight: "400", subsets: ["latin"], variable: "--display" });
const reading = Inter({ subsets: ["latin"], variable: "--reading" });

const siteUrl = process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL === "maxim-rysanov-dev.vercel.app"
    ? "https://maxim-rysanov-dev.vercel.app/"
    : "https://www.maximrysanov.com/";
const shareTitle = "Maxim Rysanov | Violist & Conductor";
const shareDescription = "Explore upcoming concerts, recordings, videos and photos on Maxim Rysanov’s official website.";
const shareImage = siteUrl + "social/maxim-rysanov.png";
const shareImageAlt = "Maxim Rysanov playing viola and conducting, with a musical staff on a cobalt blue background.";

export default function Layout({ children }: { children: React.ReactNode }) {
    return (
        <MotionConfig reducedMotion="user" transition={{ ease, duration: 0.4 }}>
            <Head>
                <title>Maxim Rysanov</title>
                <meta
                    name="description"
                    content={intro}
                />
                <meta property="og:type" content="website" />
                <meta property="og:url" content={siteUrl} />
                <meta property="og:site_name" content="Maxim Rysanov" />
                <meta property="og:title" content={shareTitle} />
                <meta property="og:description" content={shareDescription} />
                <meta property="og:image" content={shareImage} />
                <meta property="og:image:type" content="image/png" />
                <meta property="og:image:width" content="1200" />
                <meta property="og:image:height" content="630" />
                <meta property="og:image:alt" content={shareImageAlt} />
                <meta name="twitter:card" content="summary_large_image" />
                <meta name="twitter:title" content={shareTitle} />
                <meta name="twitter:description" content={shareDescription} />
                <meta name="twitter:image" content={shareImage} />
                <meta name="twitter:image:alt" content={shareImageAlt} />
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
