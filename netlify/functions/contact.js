const { createClient } = require('@supabase/supabase-js');

const jsonHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store'
};

const allowedMethods = ['POST'];
const validContactMethods = new Set(['email', 'phone', 'text', 'none']);
const maxBodyBytes = 16 * 1024;

function response(statusCode, body, headers = {}) {
  return {
    statusCode,
    headers: {
      ...jsonHeaders,
      ...headers
    },
    body: JSON.stringify(body)
  };
}

function parseJsonBody(event) {
  const rawBody = event?.body ?? '';
  const decodedBody = event?.isBase64Encoded
    ? Buffer.from(rawBody, 'base64').toString('utf8')
    : rawBody;

  if (Buffer.byteLength(decodedBody ?? '', 'utf8') > maxBodyBytes) {
    return { error: 'too_large' };
  }

  try {
    return { data: JSON.parse(decodedBody || '{}') ?? {} };
  } catch {
    return { error: 'invalid_json' };
  }
}

function cleanString(value, maxLength) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function validateSubmission(data) {
  const displayName = cleanString(data?.displayName ?? '', 120);
  const contactMethod = cleanString(data?.contactMethod ?? '', 20);
  const contactValue = cleanString(data?.contactValue ?? '', 240);
  const safeContactTime = cleanString(data?.safeContactTime ?? '', 500);
  const message = cleanString(data?.message ?? '', 2000);
  const consent = data?.consent ?? false;
  const safeMode = data?.safeMode ?? false;
  const website = cleanString(data?.website ?? '', 240);
  const errors = {};

  if (!displayName) errors.displayName = 'Add the name, initials, or word you want us to use.';
  if (!validContactMethods.has(contactMethod)) {
    errors.contactMethod = 'Choose how you want this handled.';
  }
  if (contactMethod !== 'none' && !contactValue) {
    errors.contactValue = 'Add the contact detail you want us to use.';
  }
  if (!message) errors.message = 'Share a short note so we understand what you need.';
  if (consent !== true) errors.consent = 'Confirm that you are ready to send this information.';

  if (contactMethod === 'email' && contactValue) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(contactValue)) {
      errors.contactValue = 'Use the email address you want us to use.';
    }
  }

  if ((contactMethod === 'phone' || contactMethod === 'text') && contactValue) {
    const digits = contactValue.replace(/\D/g, '');
    if (digits.length < 7) {
      errors.contactValue = 'Use the phone number you want us to use.';
    }
  }

  return {
    values: {
      displayName,
      contactMethod,
      contactValue: contactMethod === 'none' ? null : contactValue,
      safeContactTime: safeContactTime || null,
      message,
      consent,
      safeMode: safeMode === true,
      website
    },
    errors
  };
}

exports.handler = async function handler(event) {
  if (!allowedMethods.includes(event?.httpMethod ?? '')) {
    return response(
      405,
      {
        ok: false,
        code: 'method_not_allowed',
        message: 'This endpoint accepts contact form submissions only.'
      },
      { Allow: 'POST' }
    );
  }

  const parsed = parseJsonBody(event);

  if (parsed?.error === 'too_large') {
    return response(413, {
      ok: false,
      code: 'request_too_large',
      message: 'The note is too large to send. Please shorten it and try again.'
    });
  }

  if (parsed?.error === 'invalid_json') {
    return response(400, {
      ok: false,
      code: 'invalid_request',
      message: 'The form could not be read. Please try again.'
    });
  }

  const { values, errors } = validateSubmission(parsed?.data ?? {});

  if (values.website) {
    return response(200, {
      ok: true,
      code: 'received',
      message: 'Your note was received. You remain in control of next steps.'
    });
  }

  if (Object.keys(errors).length > 0) {
    return response(422, {
      ok: false,
      code: 'validation_failed',
      message: 'A few details need attention before this can be sent.',
      errors
    });
  }

  const supabaseUrl = process.env.SUPABASE_URL ?? '';
  const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? '';
  const tableName = process.env.SUPABASE_TABLE ?? 'contact_submissions';

  if (!supabaseUrl || !supabaseServiceRoleKey) {
    return response(500, {
      ok: false,
      code: 'service_unavailable',
      message: 'The form is not available right now. Please try again later.'
    });
  }

  const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });

  const { error } = await supabase.from(tableName).insert({
    display_name: values.displayName,
    contact_method: values.contactMethod,
    contact_value: values.contactValue,
    safe_contact_time: values.safeContactTime,
    message: values.message,
    consent_to_submit: values.consent,
    safe_mode_used: values.safeMode
  });

  if (error) {
    console.error('Supabase insert failed', {
      code: error?.code ?? 'unknown',
      message: error?.message ?? 'unknown'
    });

    return response(500, {
      ok: false,
      code: 'submission_failed',
      message: 'The form could not be sent right now. Please try again later.'
    });
  }

  return response(201, {
    ok: true,
    code: 'created',
    message: 'Your note was received. You remain in control of next steps.'
  });
};
