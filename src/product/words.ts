import type { Advice, Checked, Talk, Who } from "../engine/talk.ts";
import type { PressureId } from "../engine/pressure.ts";
import type { ScriptId } from "../engine/scripts.ts";

export type Lang = "en" | "es";
export const OUTCOMES = ["sent", "paused", "left", "refused"] as const;
export type Outcome = (typeof OUTCOMES)[number];
export const outcomes: Record<Outcome, [string, string]> = {
  sent: ["Sent", "The money went out."], paused: ["Paused", "They're checking first, and it stays open."],
  left: ["Not sent", "The sender decided against it."], refused: ["We said no", "Your own house rule decided."],
};
export const advice: Record<Advice, { short: string; big: string; more: string }> = {
  stop: { short: "Stop and talk", big: "Stop and talk first", more: "Don't send yet. Have the conversation, then you or your manager decide." },
  ask: { short: "Ask more", big: "Ask a little more", more: "Something is missing or needs an answer." },
  clear: { short: "Nothing found", big: "Nothing found", more: "That isn't proof. If it feels wrong to you, talk anyway." },
};
export const who: Record<Who, string> = { close: "Family or a friend, face to face", remote: "Someone they know, by phone or message", stranger: "Someone they've never met", office: "A company, bank or office", own: "Nobody. It's their own bill or account" };
export const checked: Record<Checked, string> = { yes: "Yes", no: "Not yet" };
export const pressed: Record<PressureId, string> = { words: "Told what to say here", secret: "Told to keep it quiet", phone: "On the phone right now", hurry: "Told to hurry", codes: "Asked for gift cards, crypto or a code" };

/** What the sender reads on their own phone, and the headings of the sheet. The person who wants the money may be reading that phone too, so its words are the same for
 *  everyone, name no scam, and say nothing about what we found. The Spanish was written by us and needs a native reader before launch. */
export const sender = {
  en: {
    other: "Español", title: "Before you send money", intro: "A few short questions. They are the same for everyone who gets this page. The person at the counter sees your answers.",
    story: "What is the money for?", storyHint: "Your own words are best. Leave out full names and account numbers.", whoAsked: "Who asked you for it?",
    who: { close: "Family or a friend, face to face", remote: "Someone I know, by phone or message", stranger: "Someone I've never met in person", office: "A company, bank or office", own: "Nobody. It's my own bill or account" } as Record<Who, string>,
    check: "Have you talked to them on a number you already had?", yes: "Yes", no: "Not yet",
    press: "Is any of this happening?", none: "None of these",
    pressed: { words: "I was told what to say here", secret: "I was told to keep it quiet", phone: "They're on the phone with me now", hurry: "I was told to hurry", codes: "They want gift cards, crypto or a code" } as Record<PressureId, string>,
    like: "Which one is closest to yours?", likeNone: "Something else",
    about: { family: "Help for family or a friend", romance: "Someone I met online", bank: "A call about my bank account", government: "A government office", job: "A job", check: "A check I was sent", prize: "A prize or a grant", invest: "An investment", rent: "A rental", seller: "Something I'm buying", tech: "Computer help or a refund", loan: "A loan", threat: "I was told something bad will happen", utility: "Power, gas or water", invoice: "A supplier's bill" } as Record<ScriptId, string>,
    send: "Send my answers", again: "Answer again", thanks: "Thank you", sent: "The person at the counter can see your answers. Please talk with them next.",
    // From here on, only the printed sheet uses these.
    advice: { stop: ["Please wait before you send", "You did nothing wrong. This pattern fools careful people every day."] }, seems: "This sounds like", first: "Do this first", help: "Free help", done: "This page is finished. Ask at the counter if you have a question.", emergency: "In an emergency, call 911.",
    aarp: "AARP fraud helpline, for anyone: 877-908-3360, Monday to Friday", elder: "National Elder Fraud Hotline, age 60 and over: 833-372-8311, Monday to Friday", report: "Report it: ReportFraud.ftc.gov", danger: "In danger right now? Call 911.",
  },
  es: {
    other: "English", title: "Antes de enviar dinero", intro: "Unas preguntas cortas. Son las mismas para todos los que reciben esta página. En el mostrador ven sus respuestas.",
    story: "¿Para qué es el dinero?", storyHint: "Dígalo con sus propias palabras. No ponga nombres completos ni números de cuenta.", whoAsked: "¿Quién se lo pidió?",
    who: { close: "Un familiar o amigo, en persona", remote: "Alguien que conozco, por teléfono o mensaje", stranger: "Alguien que nunca he visto en persona", office: "Una empresa, un banco o una oficina", own: "Nadie. Es mi propia cuenta o factura" } as Record<Who, string>,
    check: "¿Ya habló con esa persona a un número que usted ya tenía?", yes: "Sí", no: "Todavía no",
    press: "¿Está pasando algo de esto?", none: "Nada de esto",
    pressed: { words: "Me dijeron qué decir aquí", secret: "Me pidieron que no se lo cuente a nadie", phone: "Están conmigo en el teléfono ahora", hurry: "Me dijeron que me apure", codes: "Quieren tarjetas de regalo, cripto o un código" } as Record<PressureId, string>,
    like: "¿Cuál se parece más a lo suyo?", likeNone: "Otra cosa",
    about: { family: "Ayuda para un familiar o amigo", romance: "Alguien que conocí por internet", bank: "Una llamada sobre mi cuenta del banco", government: "Una oficina del gobierno", job: "Un trabajo", check: "Un cheque que me mandaron", prize: "Un premio o una ayuda", invest: "Una inversión", rent: "Un alquiler", seller: "Algo que estoy comprando", tech: "Ayuda con la computadora o un reembolso", loan: "Un préstamo", threat: "Me dijeron que algo malo va a pasar", utility: "Luz, gas o agua", invoice: "La factura de un proveedor" } as Record<ScriptId, string>,
    send: "Enviar mis respuestas", again: "Contestar otra vez", thanks: "Gracias", sent: "En el mostrador ya pueden ver sus respuestas. Ahora hable con la persona que le atiende.",
    advice: { stop: ["Espere antes de enviar", "Usted no hizo nada malo. Este engaño le pasa a gente muy cuidadosa todos los días."] }, seems: "Esto se parece a", first: "Haga esto primero", help: "Ayuda gratis", done: "Esta página ya terminó. Si tiene una pregunta, hágala en el mostrador.", emergency: "En una emergencia, llame al 911.",
    aarp: "Línea contra el fraude de AARP, para cualquier persona: 877-908-3360, de lunes a viernes", elder: "Línea nacional contra el fraude a mayores de 60 años: 833-372-8311, de lunes a viernes", report: "Denúncielo: ReporteFraude.ftc.gov", danger: "¿Está en peligro ahora? Llame al 911.",
  },
};
export type SenderWords = (typeof sender)["en"];
/** Each script in Spanish: its name, what to do first and how it usually goes. */
export const es: Record<ScriptId, { name: string; check: string; steps: string[] }> = {
  family: { name: "Un familiar o amigo en apuros", check: "Cuelgue y llame a su familiar al número que siempre ha tenido.", steps: ["Una llamada o mensaje dice que un nieto, un hijo o un amigo está en apuros.", "Hubo un choque, un arresto o un hospital, y el dinero hace falta hoy.", "Otra persona, un \"abogado\" o \"agente\", dice cómo pagar.", "Le piden que no se lo cuente a nadie de la familia."] },
  romance: { name: "Una pareja que solo conoce por internet", check: "Busque la foto de esa persona en internet y hable con un amigo antes de enviar dinero.", steps: ["Alguien amable le escribe por internet.", "Siempre está lejos: en el ejército, en una plataforma o trabajando en otro país.", "Planean verse, y entonces algo sale mal.", "Necesita dinero para un boleto, un hospital, la aduana o un teléfono."] },
  bank: { name: "Un falso departamento de fraude", check: "Cuelgue y llame al número que está detrás de su tarjeta.", steps: ["Un mensaje o llamada dice que hay un fraude en su cuenta.", "La persona ya sabe algunos datos, y el número parece correcto.", "Dice que hay que mover el dinero para protegerlo, o enviárselo \"a usted mismo\".", "Se queda en el teléfono hasta que usted termina."] },
  government: { name: "Una falsa llamada del gobierno", check: "Busque usted mismo el número de la oficina y pregunte si hay algún caso.", steps: ["Dicen que llaman del Seguro Social, de impuestos, de inmigración o de la policía.", "Hay una orden de arresto, una deuda o un problema con su número.", "Lo van a arrestar o a quitarle sus beneficios si no paga ahora.", "Quieren una transferencia, efectivo, cripto o tarjetas de regalo."] },
  job: { name: "Un trabajo falso", check: "Llame a la empresa al número de su propia página y pregunte si el trabajo existe.", steps: ["La oferta llega por internet, con una entrevista fácil, muchas veces por chat.", "Le mandan un cheque para equipo, o le muestran ganancias que crecen.", "Para seguir, usted tiene que pagar a un proveedor, una tarifa o un depósito.", "El cheque no tiene fondos, o las ganancias no se pueden sacar."] },
  check: { name: "Un cheque falso, y le piden devolver una parte", check: "Pregunte al banco que emitió el cheque si es bueno. Espere antes de enviar nada.", steps: ["Llega un cheque por más de lo debido: por una venta, una encuesta o un favor.", "Usted lo deposita y el banco muestra el dinero.", "Le dicen que envíe una parte, y rápido.", "Días después el cheque es devuelto, y usted debe todo el dinero."] },
  prize: { name: "Un premio o ayuda que cobra una tarifa", check: "Busque usted mismo la lotería o la oficina y pregunte. Si el mensaje es de un amigo, llámelo.", steps: ["Le dicen que ganó una lotería, un premio o una ayuda.", "Antes de pagarle hay un impuesto, una tarifa o un seguro.", "Usted paga, y aparece otra tarifa.", "Muchas veces el mensaje viene \"de\" un amigo al que le robaron la cuenta."] },
  invest: { name: "Una inversión de la que no puede sacar el dinero", check: "Primero intente retirar una cantidad real. Busque el nombre del sitio con la palabra \"estafa\".", steps: ["Alguien en internet, muchas veces un amigo nuevo, muestra grandes ganancias.", "Una página o aplicación muestra que el dinero crece.", "Para sacarlo hay que pagar un impuesto o una tarifa.", "Entra más dinero y no sale nada."] },
  rent: { name: "Un alquiler de alguien que no es el dueño", check: "Pida entrar en la vivienda antes de pagar, y busque la dirección con la palabra \"alquiler\".", steps: ["Una casa o un lugar de vacaciones se anuncia a buen precio.", "El \"dueño\" está lejos y no puede mostrarlo.", "Quiere el depósito o el primer mes ahora, antes de que otro lo tome.", "El dueño verdadero nunca ha oído de esa persona."] },
  seller: { name: "Un vendedor que desaparece", check: "Pida pagar al recibirlo o con tarjeta de crédito. Busque el nombre y el teléfono del vendedor.", steps: ["Algo se vende por internet: una mascota, boletos, un carro, un teléfono.", "El vendedor quiere una transferencia porque es rápida.", "Después de pagar aparece otro costo, como el envío o un seguro.", "Luego el vendedor deja de contestar."] },
  tech: { name: "Un falso soporte técnico o reembolso", check: "Apague el aparato y llame a la empresa al número de su aplicación o factura.", steps: ["Un aviso en la pantalla, un correo o una búsqueda le da un número de ayuda.", "El \"agente\" entra en su computadora o teléfono.", "Dice que le devolvieron dinero de más, o que hay que arreglar su cuenta.", "Le pide que envíe la diferencia o un pago de prueba."] },
  loan: { name: "Un préstamo que cobra antes", check: "Pregunte por el prestamista en la oficina de bancos de su estado antes de pagar.", steps: ["Un prestamista le aprueba rápido, sin importar su crédito.", "Primero hay que pagar una tarifa, un seguro o una cuota.", "O ponen dinero en su cuenta y le piden que lo devuelva.", "El préstamo nunca llega."] },
  threat: { name: "Una amenaza o un chantaje", check: "Si alguien puede estar en peligro, llame al 911. Pagar suele traer otra exigencia.", steps: ["Dicen que tienen a un familiar, o que tienen fotos privadas suyas.", "Usted debe quedarse en la línea y pagar enseguida.", "Le dicen que no llame a la policía.", "Casi siempre lo hacen desde lejos, y no hay nada detrás."] },
  utility: { name: "Una llamada que amenaza con cortar la luz", check: "Llame al número impreso en su factura.", steps: ["Dicen que en una hora le cortan la luz, el gas o el agua.", "Suenan como la compañía y a veces saben su dirección.", "Solo una transferencia o tarjeta de regalo es bastante rápida.", "La cuenta verdadera está al día, o la compañía esperaría."] },
  invoice: { name: "Datos bancarios cambiados", check: "Llame al proveedor a un número de una factura o contrato anterior.", steps: ["Un proveedor, abogado o compañía que usted conoce le manda un correo.", "Los datos del banco cambiaron, o viene una factura nueva.", "El correo parece real porque alguien ha estado leyendo los verdaderos.", "El proveedor verdadero nunca recibe el pago."] },
};

/** What is kept of an answer: what the page said, without anything that isn't needed later. */
export type Seen = Pick<Talk, "advice" | "why" | "missing" | "read"> & { script: ScriptId | null; others: ScriptId[]; pressed: PressureId[]; tells: { tell: string; words: string; at: number }[] };
export const keep = (t: Talk): Seen => ({ advice: t.advice, why: t.why, missing: t.missing, read: t.read, script: t.script?.id ?? null, others: t.others.map((m) => m.id), pressed: t.pressed.map((p) => p.id), tells: t.tells.map(({ tell, words, at }) => ({ tell, words, at })) });
/** Long runs of digits and email addresses never leave the browser, and never reach the database. */
export const clean = (s: string) => s.replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, "[email removed]").replace(/\+?\(?\d(?:[\s().-]{0,2}\d){7,}/g, "[number removed]");
