import { db, tipitakaContent } from "@tripitaka-gpt/database";
import { getEmbedding } from "../apps/web/lib/embedding";

const sampleData = [
  {
    bookSlug: "digha-nikaya",
    pageNumber: 1,
    h1Sin: "දීඝ නිකාය",
    h1Pali: "Dīgha Nikāya",
    h2Sin: "සීලක්කන්ධවර්ගය",
    h2Pali: "Sīlakkhandhavagga",
    h3Sin: "බ්‍රහ්මජාල සූත්‍රය",
    h3Pali: "Brahmajāla Sutta",
    contentSin:
      "එවං මේ සුතං - එතෙ සමයේ භගවා සාවත්තියේ ජේතවනරස්මි අනාතපිණ්ඩිකස්ස ආරාමේ විහරති",
    contentPali:
      "Evaṃ me sutaṃ - ekaṃ samayaṃ bhagavā sāvatthiyaṃ viharati jetavane anāthapiṇḍikassa ārāme",
  },
  {
    bookSlug: "digha-nikaya",
    pageNumber: 2,
    h1Sin: "දීඝ නිකාය",
    h1Pali: "Dīgha Nikāya",
    h2Sin: "සීලක්කන්ධවර්ගය",
    h2Pali: "Sīlakkhandhavagga",
    h3Sin: "සමංතපාසාදික සූත්‍රය",
    h3Pali: "Samantapāsādika Sutta",
    contentSin: "ශිෂ්ටාචාරය සිඳුම් ගිය අයගේ සමුදායවෙතින් එතුමා ගණනවත්ම සුස්මුත්ත වෙයි",
    contentPali:
      "Śīlavā nāvitathā bhikkhu ānanda bhāvitakāyakammanto bhāvitavācīkammanto bhāvitamano",
  },
  {
    bookSlug: "majjhima-nikaya",
    pageNumber: 1,
    h1Sin: "මජ්ඣිම නිකාය",
    h1Pali: "Majjhima Nikāya",
    h2Sin: "මුලපණ්ණාසක",
    h2Pali: "Mūlapaṇṇāsaka",
    h3Sin: "මුලපරියාය සූත්‍රය",
    h3Pali: "Mūlapariyāya Sutta",
    contentSin:
      "කතන්නු නිස්සිතවස්තු කඨිතව අඹෙ විසයවී, කතන්නු නිස්සිතවස්තු කඨිතවාම එ අම්බිකා",
    contentPali:
      "Bhikkhave, ekaṃ dhammam nāhaṃ samanupassāmi yaṃ evam mānasikaroto bhikkhu bhayam sampatijāyati",
  },
  {
    bookSlug: "samyutta-nikaya",
    pageNumber: 1,
    h1Sin: "සංයුත්ත නිකාය",
    h1Pali: "Saṃyutta Nikāya",
    h2Sin: "සක්ඛරසංයුත්තම්",
    h2Pali: "Sakkharasamyuttaṃ",
    h3Sin: "ගිරිමානන්දසූත්‍රය",
    h3Pali: "Girimānandasutta",
    contentSin:
      "සුත්තංතෝ තසිතබ්‍ර නිස්සිතවස්තු කඨිතවීමුණෙ, තසිතබ්‍ර නිස්සිතවස්තු කඨිතවාණු අම්බිකා",
    contentPali:
      "Sandiṭṭhiko so bhagavā, akālavādī, ehipassiko, opanayiko, paccattaṃ veditabbo viññūhi",
  },
  {
    bookSlug: "anguttara-nikaya",
    pageNumber: 1,
    h1Sin: "අංගුත්තර නිකාය",
    h1Pali: "Aṅguttara Nikāya",
    h2Sin: "එකක නිපාතය",
    h2Pali: "Ekaka Nipāta",
    h3Sin: "බුද්ධවග්ගය",
    h3Pali: "Buddhavagga",
    contentSin: "එකෙකු ධර්ම නිස්සිතවස්තු කඨිතවීමුණෙ තස්ස තෙ ධර්ම යෝගයින්",
    contentPali:
      "Ekadhammo bhikkhave, yo bhikkhu bhāveyya, tassa sabbasaṅkhāra samatha gacchanti",
  },
  {
    bookSlug: "khuddaka-nikaya",
    pageNumber: 1,
    h1Sin: "ඛුද්දක නිකාය",
    h1Pali: "Khuddaka Nikāya",
    h2Sin: "ධම්මපදය",
    h2Pali: "Dhammapada",
    h3Sin: "යමකවර්ගය",
    h3Pali: "Yamakavagga",
    contentSin:
      "මනස පුබ්බංගමා ධම්මා, මනස සේට්ඨා, මනස දාතු. මනසා චෙ පවුතසු, පසුතං ඩුක්ඛමසුවන්තி",
    contentPali:
      "Mano pubbaṅgamā dhammā, mano seṭṭhā, mano dātū. Manasā ce pasannacittaṃ, pasutaṃ atha vā dukkhaṃ anusuyāti",
  },
  {
    bookSlug: "vinaya-pitaka",
    pageNumber: 1,
    h1Sin: "විනයපිටකය",
    h1Pali: "Vinaya Piṭaka",
    h2Sin: "පාතිමොක්ඛ",
    h2Pali: "Pātimokkha",
    h3Sin: "නිස්සිතවර්ගය",
    h3Pali: "Nissaggiyavagga",
    contentSin:
      "පරිජාතිකවස්තුසිටි නිස්සිතවස්තු කඨිතවිතටි තස්ස තෙ ධර්ම",
    contentPali:
      "Parijaññakavatthu nissaggiyavatthu paññattaṃ. Tattha nissaggiyavatthu paññattaṃ",
  },
  {
    bookSlug: "sutta-nipata",
    pageNumber: 1,
    h1Sin: "සුත්ත නිපාතය",
    h1Pali: "Sutta Nipāta",
    h2Sin: "උරගවර්ගය",
    h2Pali: "Uragavagga",
    h3Sin: "ධනිය සුත්තය",
    h3Pali: "Dhaniyasutta",
    contentSin: "මෙ නිස්සිතවස්තු කඨිතවීමුණෙ තස්ස තෙ ධර්ම",
    contentPali:
      "Usuyāmi khosituṃ, khosetuṃ ne khoseyya, khosanto khoseyya, na khosanto khoseyya",
  },
  {
    bookSlug: "theragatha",
    pageNumber: 1,
    h1Sin: "තෙරගාතා",
    h1Pali: "Theragāthā",
    h2Sin: "අෙකකනිපාතිකා",
    h2Pali: "Ekakanipātikā",
    contentSin:
      "සුණ්ණිසිතසිතෂසුතිබ්‍ර භිකු ගතිසිතබ්‍ර නිස්සිතවස්තු කඨිතවීමුණෙ",
    contentPali:
      "Sammasane sve amatogadhe, pathaṃ dasseyya desayissāmi, tato tumhe dukkhasmā pamokkhissāmi",
  },
  {
    bookSlug: "therigatha",
    pageNumber: 1,
    h1Sin: "තෙරිගාතා",
    h1Pali: "Therīgāthā",
    h2Sin: "අෙකකනිපාතිකා",
    h2Pali: "Ekakanipātikā",
    contentSin: "නිස්සිතවස්තු කඨිතවිතටි තස්ස තෙ ධර්ම සිතිබ්‍ර",
    contentPali:
      "Ānandā mayhaṃ bhagavā dvajjhāgato vasantassa khīrassānam, dossetuṃ ne dossetāmi",
  },
];

async function seedDatabase() {
  console.log("Starting database seeding...");

  try {
    for (const data of sampleData) {
      try {
        console.log(`Processing: ${data.h3Sin || data.h3Pali}...`);

        // Get embedding for Sinhala content
        const embedding = await getEmbedding(data.contentSin);

        // Insert into database
        const result = await db.insert(tipitakaContent).values({
          ...data,
          embedding,
        });

        console.log(`✓ Inserted: ${data.h3Sin || data.h3Pali}`);
      } catch (itemError) {
        console.error(
          `Error processing ${data.h3Sin || data.h3Pali}:`,
          itemError
        );
      }
    }

    console.log("✅ Database seeding completed!");
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
}

seedDatabase();
