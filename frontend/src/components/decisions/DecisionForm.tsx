import React, { useState } from 'react';
import { validateMinLength, validateRequired } from '../../lib/validators';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Select } from '../ui/Select';
import { Textarea } from '../ui/Textarea';

const DECISION_OPTIONS = [
  { value: 'Aprobar recomendación', label: 'Aprobar recomendación' },
  { value: 'Aprobar con modificaciones', label: 'Aprobar con modificaciones' },
  { value: 'Rechazar recomendación', label: 'Rechazar recomendación' },
  { value: 'Escalar a autoridad', label: 'Escalar a autoridad' },
  { value: 'Comunicar a la población', label: 'Comunicar a la población' },
];

interface DecisionFormProps {
  submitting: boolean;
  onSubmit: (values: { decision_final: string; justificacion: string }) => Promise<void>;
}

export function DecisionForm({ submitting, onSubmit }: DecisionFormProps) {
  const [decisionFinal, setDecisionFinal] = useState('');
  const [justificacion, setJustificacion] = useState('');
  const [errors, setErrors] = useState<{
    decision_final?: string;
    justificacion?: string;
  }>({});

  const validateDecision = (val: string) => validateRequired(val, 'decisión final');
  const validateJustificacion = (val: string) =>
    validateRequired(val, 'justificación') ??
    validateMinLength(
      val,
      20,
      'La justificación debe tener al menos 20 caracteres.',
    );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = {
      decision_final: validateDecision(decisionFinal),
      justificacion: validateJustificacion(justificacion),
    };
    setErrors(nextErrors);

    if (nextErrors.decision_final || nextErrors.justificacion) {
      return;
    }

    await onSubmit({
      decision_final: decisionFinal,
      justificacion: justificacion.trim(),
    });

    setDecisionFinal('');
    setJustificacion('');
    setErrors({});
  };

  return (
    <Card title="Registrar decisión del Comandante">
      <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <Select
          label="Decisión final"
          placeholder="Seleccione una decisión..."
          options={DECISION_OPTIONS}
          value={decisionFinal}
          error={errors.decision_final}
          onBlur={() =>
            setErrors((prev) => ({
              ...prev,
              decision_final: validateDecision(decisionFinal),
            }))
          }
          onChange={(e) => {
            const val = e.target.value;
            setDecisionFinal(val);
            if (errors.decision_final) {
              setErrors((prev) => ({ ...prev, decision_final: validateDecision(val) }));
            }
          }}
        />

        <Textarea
          label="Justificación"
          placeholder="Fundamente la decisión operativa y las instrucciones para los equipos de respuesta..."
          value={justificacion}
          error={errors.justificacion}
          helper={`Caracteres ingresados: ${justificacion.trim().length} / mínimo 20`}
          onBlur={() =>
            setErrors((prev) => ({
              ...prev,
              justificacion: validateJustificacion(justificacion),
            }))
          }
          onChange={(e) => {
            const val = e.target.value;
            setJustificacion(val);
            if (errors.justificacion) {
              setErrors((prev) => ({ ...prev, justificacion: validateJustificacion(val) }));
            }
          }}
        />

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button type="submit" loading={submitting} loadingText="Guardando...">
            Registrar decisión
          </Button>
        </div>
      </form>
    </Card>
  );
}
