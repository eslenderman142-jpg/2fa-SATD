import React, { useEffect, useState } from 'react';
import {
  computeRiskPreview,
  validateMinLength,
  validateRange1To5,
  validateRequired,
} from '../../lib/validators';
import {
  CriticalAsset,
  Incident,
  IncidentStatus,
  IncidentType,
} from '../../types';
import { Button } from '../ui/Button';
import { RiskBadge } from '../ui/RiskBadge';
import { Select } from '../ui/Select';
import { Textarea } from '../ui/Textarea';

const INCIDENT_TYPE_OPTIONS: Array<{ value: IncidentType; label: string }> = [
  { value: 'ransomware', label: 'Ransomware' },
  { value: 'DDoS', label: 'DDoS' },
  { value: 'phishing', label: 'Phishing' },
  { value: 'intrusión SCADA', label: 'Intrusión SCADA' },
  { value: 'desinformación', label: 'Desinformación' },
];

const SCALE_OPTIONS = [
  { value: 1, label: '1 - Muy bajo' },
  { value: 2, label: '2 - Bajo' },
  { value: 3, label: '3 - Moderado' },
  { value: 4, label: '4 - Alto' },
  { value: 5, label: '5 - Crítico' },
];

const STATUS_OPTIONS: Array<{ value: IncidentStatus; label: string }> = [
  { value: 'Registrado', label: 'Registrado' },
  { value: 'En Mitigación', label: 'En Mitigación' },
  { value: 'Resuelto', label: 'Resuelto' },
];

export interface IncidentFormValues {
  tipo: IncidentType | '';
  activo_critico_id: string;
  probabilidad: number;
  impacto: number;
  descripcion: string;
  estado: IncidentStatus;
}

interface IncidentFormProps {
  assets: CriticalAsset[];
  initialIncident?: Incident | null;
  submitting: boolean;
  onSubmit: (values: {
    tipo: IncidentType;
    activo_critico_id: number;
    probabilidad: number;
    impacto: number;
    descripcion: string;
    estado?: IncidentStatus;
  }) => Promise<void>;
  onCancel?: () => void;
}

type FieldErrors = Partial<Record<'tipo' | 'activo_critico_id' | 'probabilidad' | 'impacto' | 'descripcion', string>>;

export function IncidentForm({
  assets,
  initialIncident,
  submitting,
  onSubmit,
  onCancel,
}: IncidentFormProps) {
  const [values, setValues] = useState<IncidentFormValues>({
    tipo: initialIncident?.tipo ?? '',
    activo_critico_id: initialIncident ? String(initialIncident.activo_critico_id) : '',
    probabilidad: initialIncident?.probabilidad ?? 3,
    impacto: initialIncident?.impacto ?? 3,
    descripcion: initialIncident?.descripcion ?? '',
    estado: initialIncident?.estado ?? 'Registrado',
  });

  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    if (initialIncident) {
      setValues({
        tipo: initialIncident.tipo,
        activo_critico_id: String(initialIncident.activo_critico_id),
        probabilidad: initialIncident.probabilidad,
        impacto: initialIncident.impacto,
        descripcion: initialIncident.descripcion,
        estado: initialIncident.estado,
      });
    } else {
      setValues({
        tipo: '',
        activo_critico_id: '',
        probabilidad: 3,
        impacto: 3,
        descripcion: '',
        estado: 'Registrado',
      });
    }
    setErrors({});
  }, [initialIncident]);

  const validateField = (name: keyof FieldErrors, current: IncidentFormValues): string | undefined => {
    switch (name) {
      case 'tipo':
        return validateRequired(current.tipo, 'tipo de incidente');
      case 'activo_critico_id':
        return validateRequired(current.activo_critico_id, 'activo crítico');
      case 'probabilidad':
        return validateRange1To5(current.probabilidad, 'Probabilidad');
      case 'impacto':
        return validateRange1To5(current.impacto, 'Impacto');
      case 'descripcion':
        return (
          validateRequired(current.descripcion, 'descripción') ??
          validateMinLength(
            current.descripcion,
            10,
            'La descripción debe tener al menos 10 caracteres.',
          )
        );
      default:
        return undefined;
    }
  };

  const handleBlur = (name: keyof FieldErrors) => {
    const err = validateField(name, values);
    setErrors((prev) => ({ ...prev, [name]: err }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: FieldErrors = {
      tipo: validateField('tipo', values),
      activo_critico_id: validateField('activo_critico_id', values),
      probabilidad: validateField('probabilidad', values),
      impacto: validateField('impacto', values),
      descripcion: validateField('descripcion', values),
    };
    setErrors(nextErrors);

    if (Object.values(nextErrors).some(Boolean)) {
      return;
    }

    await onSubmit({
      tipo: values.tipo as IncidentType,
      activo_critico_id: Number(values.activo_critico_id),
      probabilidad: values.probabilidad,
      impacto: values.impacto,
      descripcion: values.descripcion.trim(),
      estado: initialIncident ? values.estado : undefined,
    });

    if (!initialIncident) {
      setValues({
        tipo: '',
        activo_critico_id: '',
        probabilidad: 3,
        impacto: 3,
        descripcion: '',
        estado: 'Registrado',
      });
      setErrors({});
    }
  };

  const preview = computeRiskPreview(values.probabilidad, values.impacto);

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="form-grid-2">
        <Select
          label="Tipo de incidente"
          placeholder="Seleccione un tipo..."
          options={INCIDENT_TYPE_OPTIONS}
          value={values.tipo}
          error={errors.tipo}
          onBlur={() => handleBlur('tipo')}
          onChange={(e) => {
            const next = { ...values, tipo: e.target.value as IncidentType | '' };
            setValues(next);
            if (errors.tipo) {
              setErrors((prev) => ({ ...prev, tipo: validateField('tipo', next) }));
            }
          }}
        />

        <Select
          label="Activo crítico afectado"
          placeholder="Seleccione un activo..."
          options={assets.map((a) => ({
            value: a.id,
            label: `${a.nombre} (${a.sector})`,
          }))}
          value={values.activo_critico_id}
          error={errors.activo_critico_id}
          onBlur={() => handleBlur('activo_critico_id')}
          onChange={(e) => {
            const next = { ...values, activo_critico_id: e.target.value };
            setValues(next);
            if (errors.activo_critico_id) {
              setErrors((prev) => ({
                ...prev,
                activo_critico_id: validateField('activo_critico_id', next),
              }));
            }
          }}
        />

        <Select
          label="Probabilidad (1–5)"
          options={SCALE_OPTIONS}
          value={values.probabilidad}
          error={errors.probabilidad}
          onBlur={() => handleBlur('probabilidad')}
          onChange={(e) => {
            const next = { ...values, probabilidad: Number(e.target.value) };
            setValues(next);
          }}
        />

        <Select
          label="Impacto (1–5)"
          options={SCALE_OPTIONS}
          value={values.impacto}
          error={errors.impacto}
          onBlur={() => handleBlur('impacto')}
          onChange={(e) => {
            const next = { ...values, impacto: Number(e.target.value) };
            setValues(next);
          }}
        />

        {initialIncident && (
          <div className="form-span-2">
            <Select
              label="Estado del incidente"
              options={STATUS_OPTIONS}
              value={values.estado}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, estado: e.target.value as IncidentStatus }))
              }
            />
          </div>
        )}

        <div className="form-span-2">
          <Textarea
            label="Descripción detallada"
            placeholder="Describa los síntomas detectados, alcance y sistemas comprometidos..."
            value={values.descripcion}
            error={errors.descripcion}
            helper="Mínimo 10 caracteres."
            onBlur={() => handleBlur('descripcion')}
            onChange={(e) => {
              const next = { ...values, descripcion: e.target.value };
              setValues(next);
              if (errors.descripcion) {
                setErrors((prev) => ({
                  ...prev,
                  descripcion: validateField('descripcion', next),
                }));
              }
            }}
          />
        </div>
      </div>

      <div
        className="banner banner-info"
        style={{
          marginTop: '14px',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
        }}
      >
        <span style={{ fontWeight: 600 }}>
          Vista previa del riesgo (Probabilidad × Impacto):
        </span>
        <RiskBadge classification={preview.classification} score={preview.score} />
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '10px',
          marginTop: '16px',
          flexWrap: 'wrap',
        }}
      >
        {onCancel && (
          <Button variant="ghost" onClick={onCancel} disabled={submitting}>
            Cancelar
          </Button>
        )}
        <Button type="submit" loading={submitting} loadingText="Guardando...">
          Guardar incidente
        </Button>
      </div>
    </form>
  );
}
