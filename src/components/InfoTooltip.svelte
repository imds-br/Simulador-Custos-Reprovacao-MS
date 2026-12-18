<script>
    export let text = '';
    export let position = 'bottom';

    let visible = false;
    let triggerEl;
    let style = '';

    function show() {
        if (!triggerEl) return;
        const rect = triggerEl.getBoundingClientRect();
        const tooltipWidth = 240;
        const margin = 12;

        if (position === 'right') {
            const left = Math.min(rect.right + 10, window.innerWidth - tooltipWidth - margin);
            const top = Math.max(margin, rect.top + rect.height / 2);
            style = `left: ${left}px; top: ${top}px; transform: translateY(-50%);`;
        } else {
            let left = rect.left + rect.width / 2 - tooltipWidth / 2;
            left = Math.max(margin, Math.min(left, window.innerWidth - tooltipWidth - margin));
            const top = rect.bottom + 8;
            style = `left: ${left}px; top: ${top}px;`;
        }
        visible = true;
    }

    function hide() {
        visible = false;
    }
</script>

<span
    class="tooltip-anchor"
    bind:this={triggerEl}
    on:mouseenter={show}
    on:mouseleave={hide}
    on:focusin={show}
    on:focusout={hide}
>
    <button type="button" class="info-btn" aria-label="Mais informações">?</button>
</span>

{#if visible}
    <div class="tooltip-box" {style} role="tooltip">
        {text}
    </div>
{/if}

<style>
    .tooltip-anchor {
        display: inline-flex;
        align-items: center;
        flex-shrink: 0;
    }

    .info-btn {
        width: 16px;
        height: 16px;
        border-radius: 50%;
        border: 1px solid #cbd5e1;
        background-color: #f8fafc;
        color: #64748b;
        font-size: 0.68rem;
        font-weight: 700;
        line-height: 1;
        padding: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: help;
        transition: all 0.15s ease;
    }

    .info-btn:hover,
    .info-btn:focus {
        background-color: var(--imds-blue);
        border-color: var(--imds-blue);
        color: #ffffff;
        outline: none;
    }

    .tooltip-box {
        position: fixed;
        z-index: 9999;
        width: 240px;
        background-color: var(--imds-dark-blue);
        color: #ffffff;
        font-size: 0.78rem;
        font-weight: 400;
        line-height: 1.4;
        padding: 10px 12px;
        border-radius: 8px;
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18);
        pointer-events: none;
        text-transform: none;
        text-align: left;
    }
</style>