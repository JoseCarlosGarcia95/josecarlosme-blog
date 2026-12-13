---
title: "Gimnasios del pensamiento"
date: 2026-12-13
category: opinion
tags: ["ia", "matemáticas", "opinión"]
image: /img/posts/ia/gimnasios.jpg
imageAlt: "Mancuerna formada por curvas concéntricas de color turquesa y violeta."
description: "Qué tienen que ver la hipótesis de Riemann, las ecuaciones de Navier-Stokes y el blog sobre Jerez por el que aprendí PHP."
---

Mi primera web fue un blog en el que escribía sobre cosas de Jerez. En algún momento se me ocurrió que estaría bastante mejor si lo convertía en una red social. Y así fue como aprendí PHP.

Si por aquel entonces hubiese podido pedirle a una IA que me convirtiese el blog en una red social, seguramente habría seguido trasteando con ordenadores. Conociéndome, también habría querido saber cómo funcionaba aquello por dentro. Pero dudo mucho que hubiese profundizado tanto.

## Riemann y Navier-Stokes

Cuando me enteré de lo de la hipótesis de Riemann tuve una sensación bastante rara. Noté como si una parte de mí se hubiese roto. Y a la vez estaba entusiasmado. Era la primera vez que tenía la sensación de estar delante de una inteligencia muy superior a la nuestra.

Hasta entonces veía las matemáticas como algo virgen y perfecto que habíamos creado los seres humanos. Y eso que hice mi trabajo de fin de grado sobre la resolución numérica de ecuaciones diferenciales difusas y llevo media vida usando ordenadores para hacer cálculos que yo sería incapaz de terminar a mano.

Nunca me había molestado lo más mínimo que un ordenador sumase más rápido que yo. Que me ganase buscando una demostración, por lo visto, sí.

En septiembre, [OpenAI publicó una construcción para las ecuaciones de Navier-Stokes](https://openai.com/es-ES/index/navier-stokes-solution/). En ella, el fluido parte del reposo y se le aplica una fuerza externa suave. La energía cinética se mantiene acotada y, sin embargo, la velocidad llega a hacerse arbitrariamente grande en un tiempo finito.

Si os chirría lo de la energía, pensad en qué estamos midiendo. Para un fluido de densidad constante igual a uno, la energía cinética es

$$
E(t)=\frac{1}{2}\int_{\mathbb{R}^3} |u(x,t)|^2\,dx.
$$

Imaginad que la velocidad se multiplica por diez en una región cuyo volumen se divide por cien. Como en la integral la velocidad aparece al cuadrado, la contribución de esa región a la energía puede seguir siendo exactamente la misma.

Esta cuenta cabe en una servilleta. Lo que no hemos demostrado en la servilleta es que el fluido pueda acabar concentrando así la energía mientras la fuerza que le aplicamos sigue siendo suave. Eso es lo difícil. La construcción de OpenAI [aborda las alternativas C y D del problema del milenio](https://github.com/openai/NavierStokesAndEuler). La pregunta de qué ocurre sin esa fuerza externa sigue en pie.

Dos meses después, el 20 de noviembre, Levent Alpöge anunció una demostración de la hipótesis de Riemann con ayuda de IA, [verificada formalmente en Lean](https://lean-lang.org/fro/about). La hipótesis afirma que todos los ceros no triviales de la función zeta de Riemann tienen parte real igual a $1/2$.

En [su comunicado del 4 de diciembre](https://www.claymath.org/news/millennium-prize-problems-update/), el Clay Mathematics Institute reconoce la verificación formal y habla de lo que nos va a costar a los humanos entender la demostración. Mientras escribo esto, el instituto [clasifica ambos problemas como activos](https://www.claymath.org/millennium-problems/).

Me gustaría saber qué parte de la demostración de Riemann acabaremos siendo capaces de explicar en una servilleta.

## Mi ventaja es la ventana de contexto

Creo que la IA puede explorar muchos más caminos que nosotros en mucho menos tiempo. Podemos pasarnos la tarde discutiendo si a eso se le puede llamar razonar. Aunque esa capacidad de razonar fuese «imaginaria», me cuesta discutir los resultados que da en el mundo real.

Diría que la única ventaja que nos queda a los humanos, de momento, es la ventana de contexto.

Me vais a permitir que use el término con cierta libertad. Si midiésemos mi ventana de contexto por la cantidad de líneas de PHP que soy capaz de recordar de aquel blog, saldría bastante mal parado. Puedo olvidar casi todos los detalles de un problema y, años después, reconocerlo en otro que aparentemente no tiene nada que ver.

En [Valendra](https://valendra.tech), la empresa que cofundé con Marta Barea, hacemos desarrollo de software, consultoría cloud, DevOps, ingeniería de datos e inteligencia artificial. A menudo tengo que tirar de un poco de todo eso para tomar una decisión de arquitectura.

Si me enseñáis una consulta SQL que tarda diez segundos, antes de ponerme a optimizarla me interesa saber quién la ejecuta. Diez segundos mirando una pantalla en blanco se hacen bastante largos. Si la consulta genera un informe una vez al mes a las tres de la mañana, a lo mejor lo más sensato es dejarla tranquila.

Claro que la IA también puede preguntarme quién ejecuta la consulta. Y si algún día recuerda por qué descartamos otras soluciones y puede aprovechar lo que aprendió durante veinte años trabajando en proyectos parecidos, no sé qué ventaja me quedará.

## El gimnasio

Hoy puedo coger el coche para ir a un sitio en el que pago por andar sobre una cinta.

Creo que vamos a acabar haciendo algo parecido con el esfuerzo intelectual. De ahí lo de los gimnasios del pensamiento.

No sé qué forma tendrán. Creo que ir será una decisión personal y que quienes no ejerciten la cabeza vivirán peor. A mí me preocupa ir perdiendo autonomía sin darme cuenta. Si cada vez que quiero formarme una opinión le encargo a una máquina que lea por mí, elija los argumentos y saque las conclusiones, cada vez me va a costar más detectar cuándo alguien intenta colarme una idea.

Yo ya delego buena parte del código en la IA. Creo que mi valor ahora está en mirar el problema desde un prisma más general y tomar decisiones de diseño, infraestructura y arquitectura. Y esas decisiones también las discuto con la IA.

Puedo llegar con un diseño, defenderlo y descubrir en la discusión que se me ha pasado algo. También puedo pedirle tres diseños, leer cuál recomienda y contestar «sí, adelante». Desde fuera, en ambos casos se ve a un tío sentado delante de un ordenador hablando con una máquina.

Hoy puedo elegir qué parte de mi trabajo quiero delegar gracias, entre otras cosas, a lo que aprendí intentando convertir aquel blog en una red social.

Lo que todavía no tengo claro es cómo habría sabido, con nueve años, qué parte me convenía hacer a mí.
