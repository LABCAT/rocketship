<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'
</script>

<Container size="content" padded>
  <Typography as="article">
    <h1>h1 Terms of Service</h1>
    <p>
      <em>Last updated: <time datetime="2026-04-05">5 April 2026</time>.</em> These terms apply to your
      use of the <b>Rocketship</b> demonstration environment and any related documentation or sample content.
      They are provided for layout and typography review only and <i>do not</i> constitute legal advice.
    </p>

    <p>
      By accessing or using the service, you agree to be bound by these terms. If you do not agree,
      you must <strong>not</strong> use the service. We may update these terms from time to time; the
      date above indicates when this version was published. References to an
      <abbr title="Application Programming Interface">API</abbr> mean our documented programmatic interfaces
      only.
    </p>

    <hr />

    <h2>h2 1. Definitions</h2>
    <dl>
      <dt>Service</dt>
      <dd>
        The websites, applications, <abbr title="Application Programming Interface">APIs</abbr>, and
        related materials made available to you, including the endpoint namespace described under
        <cite>Intellectual property</cite> below.
      </dd>
      <dt>We, us, our</dt>
      <dd>Rocketship Demo Ltd.</dd>
      <dt>You</dt>
      <dd>The individual or entity agreeing to these terms.</dd>
      <dt><dfn>Documentation</dfn></dt>
      <dd>
        Published specifications and guides we provide for correct use of the Service, including
        field names such as <var>tenant_id</var> in request bodies.
      </dd>
    </dl>

    <h2>h2 2. Eligibility and accounts</h2>
    <h3>h3 2.1 Eligibility</h3>
    <p>
      You represent that you are of legal age to form a binding contract in your jurisdiction and
      that your registration information is accurate. You are responsible for maintaining the
      confidentiality of your account credentials.
    </p>
    <h3>h3 2.2 Account security</h3>
    <p>
      You must notify us promptly of any unauthorised use of your account. If the interface shows
      <q>Your session has expired</q> or a similar message, sign in again before continuing. We are not
      liable for losses arising from your failure to safeguard login details, except where applicable
      law requires otherwise.
    </p>
    <h3>h3 2.3 Registration</h3>
    <p>When you create an account, you will typically complete the following steps in order:</p>
    <ol>
      <li>Provide accurate contact details and accept these terms;</li>
      <li>Verify your email address using the link we send to your inbox;</li>
      <li>Configure a strong password and, where offered, multi-factor authentication;</li>
      <li>Finish any organisation or billing profile required for your plan.</li>
    </ol>

    <h4>h4 2.3.1 Verification requirements</h4>
    <p>
      We may request additional evidence of identity when required for fraud prevention or
      regulatory reasons. You agree to provide accurate information when asked.
    </p>
    <h5>h5 Optional organisation details</h5>
    <p>
      Company name, VAT number, and billing address are optional unless your plan requires invoicing
      or tax reporting in your jurisdiction.
    </p>
    <h6>h6 Demo environment</h6>
    <p>
      In the Rocketship demonstration environment, some verification steps may be skipped or
      simulated; production deployments may enforce stricter checks. Mixed-direction fixtures may
      use labels containing
      <bdo dir="rtl" lang="ar" translate="no">اتجاه النص من اليمين إلى اليسار</bdo>
      (Arabic, forced RTL) solely to exercise bidirectional layout.
    </p>

    <h2>h2 3. Acceptable use</h2>
    <p>You agree that you will not, and will not permit others to:</p>
    <ul>
      <li>
        use the Service in violation of law or third-party rights, including:
        <ul>
          <li>infringement of copyright, trade secrets, or database rights;</li>
          <li>breach of export control or sanctions rules where they apply to you;</li>
        </ul>
      </li>
      <li>probe, scan, or test the vulnerability of the Service without written permission;</li>
      <li>
        interfere with or disrupt the integrity or performance of the Service or third-party data,
        for example by:
        <ol>
          <li>flooding interfaces with traffic intended to degrade availability;</li>
          <li>
            circumventing rate limits documented for the
            <abbr title="Application Programming Interface">API</abbr>;
          </li>
        </ol>
      </li>
      <li>
        attempt to decipher, decompile, disassemble, or reverse engineer any part of the Service,
        except to the extent such restrictions are prohibited by law;
      </li>
      <li>
        use automated means to access the Service in a manner that sends more requests than a human
        could reasonably produce in the same period.
      </li>
    </ul>
    <p>
      Where we publish a sample response, it is illustrative only. Example:
      <samp>HTTP/1.1 429 Too Many Requests</samp>. In the dashboard, saving a draft may be triggered
      with <kbd>Ctrl</kbd> + <kbd>S</kbd> where your browser supports it.
    </p>

    <h2>h2 4. Intellectual property</h2>
    <p>
      The Service, including its design, text, and software, is owned by us or our licensors and is
      protected by copyright and other intellectual property laws. Subject to these terms, we grant
      you a limited, non-exclusive, non-transferable licence to use the Service for its intended
      purpose. Configuration keys in your project (for example <code>ROCKETSHIP_PUBLIC_KEY</code>)
      must be kept confidential.
    </p>
    <p id="request-shape-label">Representative request shape (documentation excerpt):</p>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0" role="region" aria-labelledby="request-shape-label"><code>POST /api/v1/demo/resource HTTP/1.1
Host: api.example.com
Authorization: Bearer &lt;token&gt;
Content-Type: application/json

&#123; "tenant_id": "…", "action": "ping" &#125;</code></pre>

    <h2>h2 5. Third-party services and links</h2>
    <p>
      The Service may contain links to third-party websites or integrations. We do not control those
      services and are not responsible for their content or practices. For general context on how
      web documents are structured, you may consult the
      <a href="https://www.w3.org/TR/html52/">HTML 5.2 specification</a> (external). See also our
      <a href="https://example.com/privacy">Privacy Policy</a> for how we handle personal data in connection
      with the Service.
    </p>

    <h2>h2 6. Disclaimers</h2>
    <blockquote cite="https://example.com/legal-summary">
      <p>
        The Service is provided <strong>“as is”</strong> and <strong>“as available.”</strong> We do not
        warrant that the Service will be uninterrupted, secure, or error-free.
      </p>
      <p>
        To the fullest extent permitted by law, we disclaim all warranties, whether express,
        implied, or statutory, including implied warranties of merchantability, fitness for a
        particular purpose, and non-infringement.
      </p>
    </blockquote>
    <p>
      Nothing in these terms excludes liability that cannot be excluded under applicable
      <mark>consumer protection</mark> law.
    </p>

    <h2>h2 7. Limitation of liability</h2>
    <p>To the maximum extent permitted by applicable law:</p>
    <table>
      <caption>Illustrative liability caps (demonstration only)</caption>
      <thead>
        <tr>
          <th scope="col">Category</th>
          <th scope="col">Cap (demo)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Indirect or consequential loss</td>
          <td>Excluded except where unlawful</td>
        </tr>
        <tr>
          <td>Aggregate cap (commercial users)</td>
          <td>£100 or fees paid in the prior 12 months</td>
        </tr>
      </tbody>
    </table>
    <ol>
      <li>
        we shall not be liable for any indirect, incidental, special, consequential, or punitive
        damages, or any loss of profits, data, goodwill, or business opportunities; and
      </li>
      <li>
        our aggregate liability for any claims arising out of or related to the Service shall not
        exceed the greater of one hundred pounds sterling (£100) or the amounts you paid us for the
        Service in the twelve months preceding the claim.
        <ol>
          <li>This cap does not apply to death or personal injury caused by our negligence.</li>
          <li>
            It does not apply to fraud or fraudulent misrepresentation, where such limitations are
            void.
          </li>
        </ol>
      </li>
    </ol>
    <p>
      Some jurisdictions do not allow certain limitations; in those jurisdictions, our liability is
      limited to the fullest extent permitted by law.
    </p>

    <h2>h2 8. Termination</h2>
    <p>
      We may suspend or terminate your access to the Service if you materially breach these terms or
      if we are required to do so by law. You may stop using the Service at any time. Where we
      <del>terminate without notice in every case</del>
      <ins>give reasonable notice when practicable</ins>, we will follow the process described in
      your order form or the Documentation.
    </p>
    <p>
      Provisions that by their nature should survive termination (including intellectual property,
      disclaimers, limitation of liability, and governing law) will survive. Chemical notation in
      documentation may use subscripts for clarity, e.g. H<sub>2</sub>O is unrelated to the Service
      and shown only as a superscript/subscript example (E = mc<sup>2</sup>).
    </p>

    <h2>h2 9. Governing law</h2>
    <p>
      These terms are governed by the laws of England and Wales, without regard to conflict-of-law
      principles. The courts of London shall have exclusive jurisdiction, except where mandatory
      consumer protection rules in your country of residence require otherwise.
    </p>
    <p>
      <small
        >This subsection is a short line often used for jurisdictional footnotes in long-form legal
        pages.</small
      >
    </p>

    <hr />

    <h2>h2 10. Contact</h2>
    <p>Questions about these terms should be sent by email or post:</p>
    <p><a href="mailto:legal@example.com">legal@example.com</a></p>
    <address>
      Rocketship Demo Ltd<br />
      1 Example Street<br />
      London<br />
      United Kingdom
    </address>
  </Typography>
</Container>
