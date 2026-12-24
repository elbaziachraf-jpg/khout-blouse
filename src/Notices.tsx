import { shop, instagram } from "./config";
import { useStore } from "./ui";

export function Notices({ privacy }: { privacy: boolean }) {
  const { l } = useStore();
  const fr = l === "fr";
  const sections = privacy
    ? fr
      ? [
          [
            "Votre commande",
            "Votre nom, votre téléphone et votre ville sont nécessaires pour préparer la commande. L’adresse et le point sur la carte sont facultatifs. Ces informations servent à vous contacter et à organiser la livraison.",
          ],
          [
            "Passage à WhatsApp",
            "Le récapitulatif est préparé dans votre navigateur. En ouvrant WhatsApp, vous lui transmettez le texte prérempli, y compris le lien Google Maps si vous avez confirmé un point. Khout reçoit votre message lorsque vous l’envoyez.",
          ],
          [
            "Carte et localisation",
            "La localisation de votre appareil est utilisée à votre demande, avec votre autorisation. Vous pouvez saisir la ville manuellement. Le plan des rues est fourni par OpenStreetMap, qui reçoit votre adresse IP et les demandes de carte de la zone affichée.",
          ],
          [
            "Sur votre appareil",
            "La langue, les favoris et le panier restent dans le navigateur jusqu’à leur modification ou à l’effacement des données du site. L’introduction est mémorisée le temps de la session. Le site ne sauvegarde pas vos coordonnées dans ce stockage.",
          ],
          [
            "Vos droits",
            "Pour accéder à vos données, les rectifier ou vous opposer à leur traitement pour un motif légitime, contactez Khout sur WhatsApp.",
          ],
        ]
      : [
          [
            "Your order",
            "Your name, phone number and city are required to prepare your order. Your address and map pin are optional. We use these details to contact you and arrange delivery.",
          ],
          [
            "Opening WhatsApp",
            "The summary is prepared in your browser. Opening WhatsApp shares the prefilled text with WhatsApp, including a Google Maps link if you confirmed a pin. Khout receives your message when you send it.",
          ],
          [
            "Map and location",
            "Your device location is used only at your request and with permission. You can enter your city manually. OpenStreetMap provides street maps and receives your IP address and map requests for the area shown.",
          ],
          [
            "On your device",
            "Your browser keeps your language, favourites and bag until you change them or clear site data. The introduction is remembered for the session. The site does not save your contact details in this storage.",
          ],
          [
            "Your rights",
            "Contact Khout on WhatsApp to access or correct your information or object to processing on legitimate grounds.",
          ],
        ]
    : fr
      ? [
          [
            "Khout Blouse",
            "Khout Blouse présente des vêtements médicaux au Maroc. Pour toute question concernant le site ou une commande, contactez-nous sur WhatsApp ou Instagram.",
          ],
          [
            "Commandes",
            "Les prix sont indiqués en dirhams marocains. Les frais de livraison apparaissent dans le récapitulatif. La disponibilité des articles est confirmée sur WhatsApp. Aucun paiement n’est effectué sur ce site.",
          ],
          [
            "Données personnelles",
            "La rubrique Confidentialité précise comment vos données sont utilisées et comment exercer vos droits.",
          ],
        ]
      : [
          [
            "Khout Blouse",
            "Khout Blouse showcases medical apparel in Morocco. For questions about the site or an order, contact us on WhatsApp or Instagram.",
          ],
          [
            "Orders",
            "Prices are in Moroccan dirhams. Delivery fees appear in your order summary. Item availability is confirmed on WhatsApp. This website does not take payments.",
          ],
          [
            "Personal data",
            "See Privacy for details about how your information is used and how to exercise your rights.",
          ],
        ];
  return (
    <div className="noticeText">
      {sections.map(([title, body]) => (
        <section key={title}>
          <h3>{title}</h3>
          <p>{body}</p>
        </section>
      ))}
      <a
        className="link"
        href={"https://wa.me/" + shop.whatsapp}
        target="_blank"
        rel="noreferrer"
      >
        WhatsApp · +212 663 186 683
      </a>
      {!privacy && (
        <a className="link" href={instagram} target="_blank" rel="noreferrer">
          @{shop.instagram}
        </a>
      )}
    </div>
  );
}
