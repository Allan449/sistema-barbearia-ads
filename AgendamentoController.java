package com.barbearia.sistema;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/agendamentos")
@CrossOrigin(origins = "*") // Libera o acesso para o seu HTML e JavaScript
public class AgendamentoController {

    @Autowired
    private AgendamentoRepository repository;

    // 1. ROTA DE LISTAGEM (Para o arquivo painel.html)
    @GetMapping
    public ResponseEntity<List<Agendamento>> listarTodos() {
        List<Agendamento> lista = repository.findAll();
        return ResponseEntity.ok(lista);
    }

    // 2. ROTA DE CRIAÇÃO (Para o arquivo index.html)
    @PostMapping
    public ResponseEntity<Object> criarAgendamento(@RequestBody Agendamento novoAgendamento) {

        // Validação de segurança básica
        if (novoAgendamento.getDataHora() == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("erro", "A data e hora não podem estar vazias."));
        }

        // Regra 1: Impedir agendamento no passado
        if (novoAgendamento.getDataHora().isBefore(LocalDateTime.now())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("erro", "Não é possível agendar em um horário que já passou."));
        }

        // Regra 2: Impedir choque de horários duplicados no banco
        Optional<Agendamento> conflito = repository.findByDataHoraAndStatus(novoAgendamento.getDataHora(), "agendado");
        if (conflito.isPresent()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("erro", "Este horário já está preenchido por outro cliente."));
        }

        Agendamento salvo = repository.save(novoAgendamento);
        return ResponseEntity.status(HttpStatus.CREATED).body(salvo);
    }
}
