import { isAllowedStartDate } from "./issue-schedule";
import { z } from "zod";
import {
  GREEN_CARD_RESTRICTED_VEHICLE_MESSAGE,
  isGreenCardRestrictedVehicle,
} from "@/lib/green-card-restrictions";

const phoneRegex = /^\+?[0-9\s()\-]{10,20}$/;
const nameRegex = /^[А-ЯҐЄІЇа-яґєіїA-Za-z'’\- ]+$/;

export const emailField = z
  .string()
  .trim()
  .min(1, "Вкажіть email")
  .email("Некоректний email")
  .max(255, "Максимум 255 символів");

export const phoneField = z
  .string()
  .trim()
  .min(1, "Вкажіть номер телефону")
  .regex(phoneRegex, "Формат: +380XXXXXXXXX");

export const personNameField = z
  .string()
  .trim()
  .min(2, "Мінімум 2 символи")
  .max(100, "Максимум 100 символів")
  .regex(nameRegex, "Лише літери");

export const messageField = z.string().trim().max(1000, "Максимум 1000 символів").optional();

export const contactLeadSchema = z.object({
  name: personNameField,
  phone: phoneField,
  email: emailField,
  message: messageField,
});

export const simpleLeadSchema = z.object({
  name: personNameField,
  phone: phoneField,
  email: emailField,
  message: messageField,
});

const dateRegex = /^(\d{2})\.(\d{2})\.(\d{4})$/;

function parseDMY(value: string) {
  const match = value.match(dateRegex);
  if (!match) return null;
  const [, d, m, y] = match;
  const day = Number(d);
  const month = Number(m);
  const year = Number(y);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

function isValidDate(value: string, { maxToday = true, minYear = 1900 } = {}) {
  const date = parseDMY(value);
  if (!date) return false;
  if (date.getFullYear() < minYear) return false;
  if (maxToday && date.getTime() > Date.now()) return false;
  return true;
}

const optionalTaxId = z
  .string()
  .trim()
  .refine((value) => value === "" || /^\d{10}$/.test(value), "ІПН має містити 10 цифр")
  .optional();

const requiredTaxId = z
  .string()
  .trim()
  .min(1, "Вкажіть ІПН")
  .regex(/^\d{10}$/, "ІПН має містити 10 цифр");

const optionalChildName = personNameField.optional();
const optionalChildBirthDate = z
  .string()
  .trim()
  .refine((value) => value === "" || isValidDate(value), "Некоректна дата. Формат: дд.мм.рррр")
  .optional();

export const START_DATE_MESSAGE = "Поліс не діє в день оформлення: дата від завтра (після 18:00 — від післязавтра) і не пізніше ніж через 3 місяці";

export const sportLeadSchema = z
  .object({
    start_date: z
      .string()
      .trim()
      .min(1, "Вкажіть дату початку дії")
      .refine((v) => isValidDate(v, { maxToday: false }), "Некоректна дата. Формат: дд.мм.рррр")
      .refine((v) => {
        const d = parseDMY(v);
        return !!d && isAllowedStartDate(d);
      }, START_DATE_MESSAGE),
    is_child: z.string().optional(),
    last_name: personNameField,
    first_name: personNameField,
    middle_name: personNameField,
    birth_date: z
      .string()
      .trim()
      .min(1, "Вкажіть дату народження")
      .refine((v) => isValidDate(v), "Некоректна дата. Формат: дд.мм.рррр")
      .refine((v) => {
        const d = parseDMY(v);
        if (!d) return false;
        const age = (Date.now() - d.getTime()) / (365.25 * 24 * 3600 * 1000);
        return age >= 1 && age <= 100;
      }, "Вік має бути від 1 до 100 років"),
    tax_id: requiredTaxId,
    child_last_name: optionalChildName,
    child_first_name: optionalChildName,
    child_middle_name: optionalChildName,
    child_birth_date: optionalChildBirthDate,
    child_tax_id: optionalTaxId,
    passport_number: z
      .string()
      .trim()
      .min(6, "Мінімум 6 символів")
      .max(30, "Максимум 30 символів"),
    passport_issuer: z.string().trim().min(3, "Мінімум 3 символи").max(200, "Максимум 200 символів"),
    passport_date: z
      .string()
      .trim()
      .min(1, "Вкажіть дату видачі")
      .refine((v) => isValidDate(v), "Некоректна дата. Формат: дд.мм.рррр"),
    address: z.string().trim().min(5, "Вкажіть повну адресу").max(200, "Максимум 200 символів"),
    viber_phone: phoneField,
    email: emailField,
    message: messageField,
  })
  .superRefine((data, context) => {
    const isChild = data.is_child === "true";
    if (!isChild) return;

    const requiredChildFields = [
      ["child_last_name", data.child_last_name, "Вкажіть прізвище дитини"],
      ["child_first_name", data.child_first_name, "Вкажіть ім'я дитини"],
      ["child_middle_name", data.child_middle_name, "Вкажіть по батькові дитини"],
      ["child_birth_date", data.child_birth_date, "Вкажіть повну дату народження дитини"],
    ] as const;
    for (const [field, value, message] of requiredChildFields) {
      if (!value) context.addIssue({ code: z.ZodIssueCode.custom, message, path: [field] });
    }
  });

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "");
    if (key && !result[key]) result[key] = issue.message;
  }
  return result;
}

const latinMessage = "Заповніть латиницею (англійськими літерами)";
const latinRegex = /^[A-Za-z0-9\s'’.,\-\/№#()]+$/;

const latinOptionalText = (max = 100) =>
  z
    .string()
    .trim()
    .max(max, `Максимум ${max} символів`)
    .refine((v) => v === "" || latinRegex.test(v), latinMessage)
    .optional();
const latinRequiredText = (min: number, max: number) =>
  z
    .string()
    .trim()
    .min(min, `Мінімум ${min} символи`)
    .max(max, `Максимум ${max} символів`)
    .regex(latinRegex, latinMessage);
const latinNameField = z
  .string()
  .trim()
  .min(2, "Мінімум 2 символи")
  .max(100, "Максимум 100 символів")
  .regex(/^[A-Za-z'’\- ]+$/, latinMessage);
const numberText = (label: string, max = 10) =>
  z
    .string()
    .trim()
    .regex(/^\d{1,10}$/, `${label}: лише цифри`)
    .max(max);

export const greenCardLeadSchema = z
  .object({
    start_date: z
      .string()
      .trim()
      .min(1, "Вкажіть дату початку дії")
      .refine((v) => isValidDate(v, { maxToday: false }), "Некоректна дата. Формат: дд.мм.рррр")
      .refine((v) => {
        const d = parseDMY(v);
        return !!d && isAllowedStartDate(d);
      }, START_DATE_MESSAGE),
    last_name: latinNameField,
    first_name: latinNameField,
    middle_name: latinOptionalText(100),
    birth_date: z
      .string()
      .trim()
      .min(1, "Вкажіть дату народження")
      .refine((v) => isValidDate(v), "Некоректна дата. Формат: дд.мм.рррр"),
    tax_id: z.string().trim().regex(/^\d{10}$/, "ІПН має містити 10 цифр"),
    doc_type: z.string().trim().min(3, "Оберіть документ").max(100),
    doc_series: latinOptionalText(10),
    doc_number: latinRequiredText(4, 30),
    doc_issuer: latinRequiredText(2, 200),
    doc_date: z
      .string()
      .trim()
      .min(1, "Вкажіть дату видачі")
      .refine((v) => isValidDate(v), "Некоректна дата. Формат: дд.мм.рррр"),
    region: latinRequiredText(2, 100),
    city: latinRequiredText(2, 100),
    street: latinRequiredText(2, 150),
    house: latinRequiredText(1, 20),
    apartment: latinOptionalText(20),
    phone: phoneField,
    email: emailField,
    plate: latinRequiredText(4, 20),
    vehicle_type: z.string().trim().min(1, "Оберіть тип ТЗ").max(100),
    vin: latinOptionalText(30),
    car_brand: latinRequiredText(1, 60),
    car_model: latinRequiredText(1, 60),
    car_year: z
      .string()
      .trim()
      .regex(/^(19|20)\d{2}$/, "Рік у форматі 2020"),
    seats: numberText("К-сть місць", 3),
    mass_total: numberText("Повна маса", 7),
    mass_empty: numberText("Маса без навантаження", 7),
    engine_volume: latinOptionalText(10),
    power_kw: latinOptionalText(10),
    message: messageField,
  })
  .refine((data) => Boolean(data.engine_volume?.trim() || data.power_kw?.trim()), {
    message: "Вкажіть об'єм двигуна або потужність у кВт (для електромобіля)",
    path: ["engine_volume"],
  })
  .refine(
    (data) =>
      data.doc_type.toLowerCase().includes("id") || Boolean(data.doc_series?.trim()),
    { message: "Вкажіть серію документа", path: ["doc_series"] },
  )
  .refine((data) => !isGreenCardRestrictedVehicle(data.car_brand, data.car_model), {
    message: GREEN_CARD_RESTRICTED_VEHICLE_MESSAGE,
    path: ["car_model"],
  });

const anyText = (min: number, max: number, label = "Заповніть поле") =>
  z.string().trim().min(min, min <= 1 ? label : `Мінімум ${min} символи`).max(max, `Максимум ${max} символів`);
const optionalText = (max: number) =>
  z.string().trim().max(max, `Максимум ${max} символів`).optional();
const optionalDate = z
  .string()
  .trim()
  .refine((v) => v === "" || isValidDate(v, { maxToday: false }), "Некоректна дата. Формат: дд.мм.рррр")
  .optional();

export const autoLeadSchema = z
  .object({
    start_date: z
      .string()
      .trim()
      .min(1, "Вкажіть дату початку дії")
      .refine((v) => isValidDate(v, { maxToday: false }), "Некоректна дата. Формат: дд.мм.рррр")
      .refine((v) => {
        const d = parseDMY(v);
        return !!d && isAllowedStartDate(d);
      }, START_DATE_MESSAGE),
    last_name: personNameField,
    first_name: personNameField,
    middle_name: personNameField,
    birth_date: z
      .string()
      .trim()
      .min(1, "Вкажіть дату народження")
      .refine((v) => isValidDate(v), "Некоректна дата. Формат: дд.мм.рррр"),
    tax_id: z.string().trim().regex(/^\d{10}$/, "ІПН має містити 10 цифр"),
    address: anyText(5, 250, "Вкажіть адресу"),
    address_fact: optionalText(250),
    phone: phoneField,
    viber_phone: phoneField,
    doc_type: anyText(3, 100, "Оберіть тип документа"),
    doc_number: anyText(4, 40, "Вкажіть номер документа"),
    doc_date: z
      .string()
      .trim()
      .min(1, "Вкажіть дату видачі")
      .refine((v) => isValidDate(v), "Некоректна дата. Формат: дд.мм.рррр"),
    doc_valid_until: optionalDate,
    doc_issuer: anyText(3, 200, "Вкажіть, ким виданий"),
    car_brand: anyText(1, 60, "Вкажіть марку"),
    car_model: anyText(1, 60, "Вкажіть модель"),
    car_model_note: optionalText(60),
    reg_country: anyText(2, 60, "Вкажіть країну реєстрації"),
    plate: anyText(4, 20, "Вкажіть держномер"),
    vin: optionalText(30),
    car_year: z
      .string()
      .trim()
      .regex(/^(19|20)\d{2}$/, "Рік у форматі 2020"),
    engine_volume: optionalText(10),
    car_color: optionalText(40),
    power_kw: optionalText(10),
    mass_total: numberText("Повна маса", 7),
    mass_empty: numberText("Маса без навантаження", 7),
    seats: numberText("К-сть місць", 3),
    email: emailField,
    message: messageField,
  })
  .refine((data) => Boolean(data.engine_volume?.trim() || data.power_kw?.trim()), {
    message: "Вкажіть об'єм двигуна або потужність у кВт (для електромобіля)",
    path: ["engine_volume"],
  });

export const travelLeadSchema = z.object({
    start_date: z
      .string()
      .trim()
      .min(1, "Вкажіть дату початку дії")
      .refine((v) => isValidDate(v, { maxToday: false }), "Некоректна дата. Формат: дд.мм.рррр")
      .refine((v) => {
        const d = parseDMY(v);
        return !!d && isAllowedStartDate(d);
      }, START_DATE_MESSAGE),
  last_name: personNameField,
  first_name: personNameField,
  middle_name: personNameField,
  name_latin: z
    .string()
    .trim()
    .min(3, "Мінімум 3 символи")
    .max(120, "Максимум 120 символів")
    .regex(/^[A-Za-z'’\- ]+$/, latinMessage),
  birth_date: z
    .string()
    .trim()
    .min(1, "Вкажіть дату народження")
    .refine((v) => isValidDate(v), "Некоректна дата. Формат: дд.мм.рррр"),
  resident: anyText(1, 20, "Оберіть значення"),
  country: anyText(2, 60, "Вкажіть країну поїздки"),
  tax_id: z.string().trim().regex(/^\d{10}$/, "ІПН має містити 10 цифр"),
  phone: phoneField,
  viber_phone: phoneField,
  spd: anyText(1, 20, "Оберіть значення"),
  address: anyText(5, 250, "Вкажіть адресу"),
  suspicion_id: anyText(1, 50, "Оберіть значення"),
  passport: anyText(4, 40, "Вкажіть паспорт"),
  email: emailField,
  message: messageField,
});
