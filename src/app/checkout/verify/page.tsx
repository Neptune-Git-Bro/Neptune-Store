import Link from "next/link";
import { CheckoutVerification } from "@/components/checkout-verification";

export const dynamic = "force-dynamic";

export default async function CheckoutVerifyPage({searchParams}:{searchParams:Promise<{reference?:string;trxref?:string}>}) {
  const params=await searchParams;
  const reference=params.reference??params.trxref??"";
  return <main className="portal-page checkout-verify-page">
    <header className="site-header"><Link className="brand" href="/" aria-label="Neptune Store home"><span className="brand-mark">N</span><span>Neptune<span className="brand-light"> Store</span></span></Link></header>
    <CheckoutVerification reference={reference}/>
  </main>;
}
