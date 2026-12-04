import home from './content/pages/home.html?raw';
import steklo from './content/pages/steklo.html?raw';
import kuryatnik from './content/pages/kuryatnik.html?raw';
import komplektaciya from './content/pages/komplektaciya.html?raw';
import zakupshchikam from './content/pages/zakupshchikam.html?raw';
import o_kompanii from './content/pages/o-kompanii.html?raw';
import keysy from './content/pages/keysy.html?raw';
import dokumenty from './content/pages/dokumenty.html?raw';
import blog from './content/pages/blog.html?raw';
import kontakty from './content/pages/kontakty.html?raw';
import politika from './content/pages/politika.html?raw';
import oferta from './content/pages/oferta.html?raw';

export const pages: Record<string, string> = {
  home: home,
  steklo: steklo,
  kuryatnik: kuryatnik,
  komplektaciya: komplektaciya,
  zakupshchikam: zakupshchikam,
  o_kompanii: o_kompanii,
  keysy: keysy,
  dokumenty: dokumenty,
  blog: blog,
  kontakty: kontakty,
  politika: politika,
  oferta: oferta,
};

export const pageOrder: string[] = ['home', 'steklo', 'kuryatnik', 'komplektaciya', 'zakupshchikam', 'o_kompanii', 'keysy', 'dokumenty', 'blog', 'kontakty', 'politika', 'oferta'];
