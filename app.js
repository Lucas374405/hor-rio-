
const express = require("express");
const { engine } = require("express-handlebars");

const { sequelize, User, Room, UsageRecord } = require("./models");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.engine("handlebars", engine());
app.set("view engine", "handlebars");
app.set("views", "./views");

app.use(express.static("public"));

async function conectarBD() {
    try {
        await sequelize.authenticate();
        console.log("Conexão com o banco estabelecida com sucesso!");

        await sequelize.sync();
        console.log("Banco sincronizado com sucesso!");
    } catch (erro) {
        console.log(erro);
    }
}

app.get("/", (req, res) => {
    res.send("Projeto CRUD de Horários funcionando!");
});

app.get("/limpar-salas", async (req, res) => {

    try {

        await Room.destroy({
            where: {},
            truncate: true
        });

        res.send("Todas as salas e laboratórios foram removidos!");

    } catch (erro) {

        console.log(erro);
        res.send("Erro ao limpar a tabela.");

    }

});

app.get("/criar-salas", async (req, res) => {

    try {

        for (let i = 1; i <= 15; i++) {

            await Room.create({
                name: "Sala " + i,
                type: "sala",
                block: "A",
                capacity: 30
            });

        }

        for (let i = 1; i <= 8; i++) {

            await Room.create({
                name: "Laboratório " + i,
                type: "laboratorio",
                block: "B",
                capacity: 25
            });

        }

        res.send("15 salas e 8 laboratórios cadastrados com sucesso!");

    } catch (erro) {

        console.log(erro);
        res.send("Erro ao cadastrar salas.");

    }

});

app.get("/horarios/novo", async (req, res) => {

    const rooms = await Room.findAll();

    res.render("cadastrarHorario", {
        userId: 1,
        rooms: rooms.map(room => room.toJSON())
    });

});

app.post("/horarios", async (req, res) => {

    try {

        const {
            userId,
            roomId,
            purpose,
            startTime,
            endTime,
            notes
        } = req.body;

        const inicio = new Date(startTime);
        const fim = new Date(endTime);

        const durationMinutes = Math.floor((fim - inicio) / 60000);

        await UsageRecord.create({
            userId,
            roomId,
            purpose,
            startTime,
            endTime,
            durationMinutes,
            notes
        });

        res.redirect("/horarios");

    } catch (erro) {

        console.log(erro);
        res.send("Erro ao cadastrar horário.");

    }

});

app.get("/horarios", async (req, res) => {

    const horarios = await UsageRecord.findAll();

    res.render("horarios", {
        horarios: horarios.map(horario => horario.toJSON())
    });

});

app.listen(3000, () => {
    console.log("Servidor rodando em http://localhost:3000");
});

conectarBD();   