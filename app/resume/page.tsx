// Keep in step with public/resume.pdf.
const SKILL_GROUPS = [
  {
    label: 'Programming',
    skills: ['Python', 'JavaScript (Node.js, Express)', 'C# (working knowledge)'],
  },
  {
    label: 'Cloud',
    skills: [
      'Azure Functions',
      'Durable Functions',
      'Data Factory',
      'Synapse',
      'Storage',
      'Key Vault',
      'Entra ID',
    ],
  },
  {
    label: 'Integration',
    skills: ['REST APIs', 'Webhooks', 'OAuth 2.0', 'PSD2 / open banking', 'MCP'],
  },
  { label: 'Data & BI', skills: ['Power BI', 'Microsoft Fabric APIs'] },
  { label: 'Delivery', skills: ['Azure DevOps', 'CI/CD (YAML)', 'Bicep', 'pytest'] },
  { label: 'Languages', skills: ['English (C2)', 'Greek (native)', 'Dutch (B1)'] },
];

export default function ResumePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-20" data-testid="resume-content">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-12 gap-6">
        <h1
          className="text-5xl font-bold tracking-tight text-on-surface mb-0"
          style={{ letterSpacing: '-0.02em' }}
        >
          Resume
        </h1>

        <a
          href="/resume.pdf"
          download
          data-testid="resume-download"
          className="bg-gradient-to-br from-primary to-primary-dim text-on-primary rounded-md px-6 py-3 text-sm font-medium hover:opacity-90 transition-opacity"
        >
          Download Resume
        </a>
      </div>

      <div className="flex flex-col gap-12">
        <section>
          <h2 className="text-2xl font-semibold text-on-surface mb-8">Experience</h2>
          <div className="flex flex-col gap-6">
            <div className="bg-surface-container-low rounded-sm p-8">
              <h3 className="text-lg font-semibold text-on-surface">
                Supervisor Development &amp; Analytics
              </h3>
              <p className="text-sm text-on-surface-variant mb-4">
                @ CROP / Amersfoort, NL, Mar 2022 &ndash; Present (supervisor since 2026)
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li className="text-base text-on-surface-variant leading-relaxed">
                  Scope solutions directly with external clients and internal auditors, then onboard
                  and support them on bank, accounting and dashboard integrations
                </li>
                <li className="text-base text-on-surface-variant leading-relaxed">
                  Built an API that provisions client Power BI workspaces, deploys dashboards and
                  manages access
                </li>
                <li className="text-base text-on-surface-variant leading-relaxed">
                  Built the Exact Online integration: a sync that resumes where it stopped on large
                  ledgers, and a write API that prevents duplicate records when requests are retried
                </li>
                <li className="text-base text-on-surface-variant leading-relaxed">
                  Built the PSD2 open banking integration: client onboarding, consent, balances and
                  transactions
                </li>
                <li className="text-base text-on-surface-variant leading-relaxed">
                  Built an MCP server that gives AI assistants read-only access to logs of approved
                  applications only
                </li>
                <li className="text-base text-on-surface-variant leading-relaxed">
                  Cut a pipeline&rsquo;s runtime from 3.5 hours to 20 minutes (10.5&times;) and
                  lowered Azure costs through incremental loading and refactoring
                </li>
                <li className="text-base text-on-surface-variant leading-relaxed">
                  Introduced CI/CD (Azure DevOps, YAML) and infrastructure as code (Bicep); mentor
                  junior engineers and set coding standards
                </li>
              </ul>
            </div>

            <div className="bg-surface-container-low rounded-sm p-8">
              <h3 className="text-lg font-semibold text-on-surface">
                Digital Transformation &amp; Analytics
              </h3>
              <p className="text-sm text-on-surface-variant mb-4">
                @ K.A.S. / Thessaloniki, GR, 2019 &ndash; 2022
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li className="text-base text-on-surface-variant leading-relaxed">
                  Built dashboards and KPI reports for supplier management, sales analysis and
                  operational decisions
                </li>
                <li className="text-base text-on-surface-variant leading-relaxed">
                  Used data analysis and market research to support supply-chain strategy and
                  business continuity during COVID-19 disruptions
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-semibold text-on-surface mb-6">Skills &amp; Technologies</h2>
          <dl className="flex flex-col gap-6">
            {SKILL_GROUPS.map(({ label, skills }) => (
              <div key={label}>
                <dt className="text-sm text-on-surface-variant mb-2">{label}</dt>
                <dd className="flex flex-wrap gap-3">
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      className="bg-surface-container-low text-on-surface px-3 py-1 rounded-full text-sm"
                    >
                      {skill}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section>
          <h2 className="text-2xl font-semibold text-on-surface mb-6">Education</h2>
          <div className="flex flex-col gap-6">
            <div className="bg-surface-container-low rounded-sm p-8">
              <h3 className="text-lg font-semibold text-on-surface">
                M.Sc. Information Technology, Management and Organisational Change
              </h3>
              <p className="text-sm text-on-surface-variant">
                Lancaster University, 2018 &ndash; 2019
              </p>
            </div>
            <div className="bg-surface-container-low rounded-sm p-8">
              <h3 className="text-lg font-semibold text-on-surface">B.Sc. Computer Science</h3>
              <p className="text-sm text-on-surface-variant">
                Lancaster University, 2015 &ndash; 2018
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
