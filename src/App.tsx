import ChromeHead from './site/content/chrome-head.html?raw';
import ChromeTail from './site/content/chrome-tail.html?raw';
import { pages, pageOrder } from './site/pages-data';
import { useSiteScripts } from './site/useSiteScripts';

export default function App() {
  useSiteScripts();

  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: ChromeHead }} />
      <main id="app">
        {pageOrder.map((key) => (
          <div key={key} dangerouslySetInnerHTML={{ __html: pages[key] }} />
        ))}
      </main>
      <div dangerouslySetInnerHTML={{ __html: ChromeTail }} />
    </>
  );
}
