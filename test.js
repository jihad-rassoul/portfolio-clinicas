// Testes da lógica pura do agendamento (rodar: node test.js)
const assert=require("assert");
const {gerarDias,gerarHorarios,validarNome,validarWhats,montarMensagem}=require("./clinica-odontologica/app.js");
const dias=gerarDias(new Date("2026-12-23T10:00:00"),7);
assert.strictEqual(dias.length,7,"gera 7 dias");
assert.ok(dias.every(d=>d.getDay()!==0),"sem domingo");
const h1=gerarHorarios("2026-12-24","Dra. Exemplo A (fictícia)");
const h2=gerarHorarios("2026-12-24","Dra. Exemplo A (fictícia)");
assert.deepStrictEqual(h1,h2,"horários determinísticos");
assert.ok(h1.some(h=>h.livre)&&h1.some(h=>!h.livre),"tem livres e ocupados de exemplo");
assert.ok(validarNome("Maria Silva")&&!validarNome("Maria")&&!validarNome(""));
assert.ok(validarWhats("(11) 99999-9999")&&validarWhats("11999999999")&&!validarWhats("123"));
const msg=decodeURIComponent(montarMensagem({nome:"Maria Silva",especialidade:"Ortodontia",profissional:"Dra. Exemplo C (fictícia)",data:"24/12/2026",hora:"10:00",convenio:"Particular"}));
assert.ok(msg.includes("Maria Silva")&&msg.includes("10:00"),"mensagem WhatsApp montada");
console.log("OK — todos os testes passaram");
