import MarketingLayout from "./(marketing)/layout";
import MarketingHomePage, { metadata } from "./(marketing)/page";

export { metadata };

export default function RootHomePage() {
  return (
    <MarketingLayout>
      <MarketingHomePage />
    </MarketingLayout>
  );
}
