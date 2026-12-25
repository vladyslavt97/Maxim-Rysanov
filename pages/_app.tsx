import Layout from '@/components/Layout'
import '@/styles/globals.css'
import '@/styles/poster.css'
import 'swiper/css'
import 'swiper/css/effect-coverflow'
import '@/styles/chapters.css'
import type { AppProps } from 'next/app'

export default function App({ Component, pageProps }: AppProps) {
  return (
    <Layout>
      <Component {...pageProps} />
    </Layout>
  )
}
