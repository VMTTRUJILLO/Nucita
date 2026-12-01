# Frases de amor de Nucita 1.0

El archivo `love-phrases.json` reúne exactamente 100 idiomas diferentes y una expresión breve por idioma. Es una selección para una escena romántica, no un curso de traducción. Algunas expresiones transmiten «te quiero» o amor/afecto de manera más amplia: no existe siempre una equivalencia literal única.

Se priorizó la voz de un hombre que se dirige a una mujer en las lenguas donde esa distinción cambia la frase. Las notas por entrada documentan esas elecciones. Las romanizaciones ayudan a leer otros alfabetos; son orientativas y no sustituyen una grabación nativa.

## Referencias consultadas

- [Omniglot — I love you in many languages](https://www.omniglot.com/language/phrases/iloveyou.htm). Contraste general de frases y variantes; en particular género de destinataria en árabe, hebreo, amárico y hausa, y formas regionales. El acceso directo devolvió 403; se consultaron los fragmentos indexados y páginas individuales disponibles.
- [FluentU — How to Say I Love You in 86 Different Languages](https://www.fluentu.com/blog/learn/i-love-you-in-different-languages/). Contraste de expresiones comunes y escrituras. No se reprodujo su lista: contiene duplicaciones y algunas etiquetas de género inconsistentes; el recurso de Nucita utiliza 100 nombres de lengua únicos.
- [Dialect — Love in Swahili, Lingala, Wolof, Malagasy, Bambara and Fula](https://www.mydialect.io/en/guides/i-love-you-in-african-languages). Recurso de enseñanza con voces nativas para las seis expresiones; se eligió pulaar como la forma de fula, sin contar variedades como idiomas adicionales.
- [Omniglot — Uzbek phrases](https://omniglot.com/language/phrases/uzbek.php). Forma informal en uzbeko, con contribuciones y correcciones identificadas por el sitio.
- [Omniglot — Samoan phrases](https://www.omniglot.com/language/phrases/samoan.php). Frase en samoano.
- [Omniglot — Māori phrases](https://www.omniglot.com/language/phrases/maori.php). Frase en maorí.
- [Omniglot — Hawaiian phrases](https://www.omniglot.com/language/phrases/hawaiian.php). Contraste del hawaiano; `au` y `wau` son variantes del pronombre.
- [PolyglotClub — Javanese](https://polyglotclub.com/language/javanese/question/37028). Contraste del registro informal ngoko.

Consulta realizada el 30 de noviembre de 2026 (Colombia). La colección no ha pasado por una revisión profesional de hablantes nativos de los 100 idiomas.

## Decisiones de edición

- No se cuentan árabe estándar y sus dialectos por separado; tampoco mandarín/cantonés, kurmanji/sorani, ni pulaar/fulfulde.
- Hindi y urdu se conservan como lenguas distintas, con sus escrituras respectivas. Indonesio y malayo también se conservan como lenguas distintas.
- Tagalo se cuenta una sola vez; no se añade «filipino» como otra entrada. Chichewa se cuenta una sola vez; no se añade «nyanja».
- Se incluyen esperanto (lengua construida) y latín (lengua clásica), indicados en las notas.
- Las frases son unidades lingüísticas corrientes, no poemas, letras de canciones ni traducciones extensas de obras.

## Integración

Renderizar `text` como texto seguro (por ejemplo, `textContent`), con `dir="auto"` para los alfabetos de derecha a izquierda. Mostrar la romanización debajo cuando exista. No inferir un acento nativo a partir de estas romanizaciones. Para audio, usar grabaciones autorizadas o voces disponibles en el dispositivo; no prometer 100 voces si no existen instaladas.
