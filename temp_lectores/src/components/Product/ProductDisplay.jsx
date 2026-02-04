import React from 'react';
import { THEME } from '../../config/theme';
import PriceTag from '../common/PriceTag';

const ProductDisplay = ({ product }) => {
    if (!product) return null;

    const { descripcion, precio, tipo_accion, accion, preciosinimpuestos, cajacerrada } = product;

    let content = (
        <>
            <h1 style={{ fontSize: '3.5rem', fontWeight: '800', marginBottom: '1rem', textShadow: '0 4px 10px rgba(0,0,0,0.5)' }}>
                {descripcion}
            </h1>
            <div style={{ background: THEME.BACKGROUNDS.OVERLAY, padding: '0.5rem 2rem', borderRadius: '20px' }}>
                <PriceTag price={precio} size="5rem" showCu={true} />
            </div>
            {preciosinimpuestos && <p style={{ marginTop: '0.5rem' }}>Sin Imp: ${preciosinimpuestos}</p>}
        </>
    );

    if (tipo_accion === 'PROMO' && accion) {
        const offerData = Array.isArray(accion) ? accion[0] : accion;
        content = (
            <>
                <div style={{ background: THEME.COLORS.RED, padding: '0.5rem', borderRadius: '8px', fontWeight: 'bold', marginBottom: '1rem' }}>PROMOCIÓN</div>
                <h1 style={{ fontSize: '3rem', fontWeight: '800' }}>{descripcion}</h1>
                <div style={{ display: 'flex', gap: '2rem', marginTop: '1rem', alignItems: 'center' }}>
                    <div><div style={{ fontSize: '1.2rem' }}>Unitario</div><PriceTag price={precio} size="2rem" color="white" showCu={true} /></div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '3rem', color: THEME.COLORS.RED }}>
                        Llevando {offerData.cantidad}: <PriceTag price={offerData.precio} size="3rem" />
                    </div>
                </div>
            </>
        );
    }

    if (tipo_accion === 'OFERTA' && accion) {
        const offerData = Array.isArray(accion) ? accion[0] : accion;
        const isSingleUnit = offerData.cantidad === 1;

        content = (
            <>
                <h1 style={{ fontSize: '3rem', fontWeight: '800' }}>{descripcion}</h1>

                {/* Hide original price if it's a single unit offer */}
                {!isSingleUnit && (
                    <div style={{ fontWeight: '900', color: THEME.COLORS.RED }}>
                        <PriceTag price={precio} size="4rem" showCu={true} />
                    </div>
                )}

                <div style={{
                    border: `2px solid ${THEME.COLORS.RED}`,
                    padding: '1rem',
                    borderRadius: '20px',
                    background: 'rgba(0,0,0,0.5)',
                    marginTop: '1rem',
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    <div style={{ background: THEME.COLORS.RED, padding: '0.5rem 1rem', borderRadius: '8px', fontWeight: 'bold', marginBottom: '1rem', fontSize: '1.2rem' }}>
                        OFERTA
                    </div>

                    {!isSingleUnit && (
                        <div style={{ fontSize: '2rem', width: '100%', fontWeight: 'bold' }}>Llevando {offerData.cantidad} unidades</div>
                    )}

                    <PriceTag price={offerData.precio} size={isSingleUnit ? '6rem' : '4rem'} color={THEME.COLORS.YELLOW} showCu={true} />
                </div>
            </>
        );
    }

    if (tipo_accion === 'PQUIEBRE' && accion && Array.isArray(accion)) {
        content = (
            <>
                <h1 style={{
                    fontSize: '2rem',
                    fontWeight: '800',
                    lineHeight: '1.2',
                    marginBottom: '1.5rem',
                    maxWidth: '100%'
                }}>
                    {descripcion}
                </h1>

                {/* Precio individual */}
                <div style={{ marginBottom: '1.5rem', maxWidth: '100%' }}>
                    <PriceTag price={precio} size="3rem" showCu={true} />
                </div>

                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.8rem',
                    width: '100%',
                    maxWidth: '500px'
                }}>
                    <div style={{
                        background: THEME.COLORS.RED,
                        padding: '0.6rem 2rem',
                        borderRadius: '10px',
                        fontWeight: '900',
                        marginBottom: '1rem',
                        display: 'inline-block',
                        boxShadow: `0 4px 15px ${THEME.BACKGROUNDS.ERROR_RED.replace('0.9)', '0.4)')}`,
                        textTransform: 'uppercase',
                        letterSpacing: '1px'
                    }}>
                        Descuento por Mayor
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 1rem', opacity: 0.6, fontSize: '0.9rem', fontWeight: '600', textTransform: 'uppercase' }}>
                        <span>Cantidad</span>
                        <span>Precio Unitario</span>
                    </div>

                    {accion.map((breakPoint, idx) => (
                        <div key={idx} style={{
                            background: 'rgba(255, 255, 255, 0.1)',
                            backdropFilter: 'blur(10px)',
                            padding: '0rem 1.5rem',
                            borderRadius: '16px',
                            border: '1px solid rgba(255,255,255,0.1)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                        }}>
                            <div style={{ fontSize: '1.2rem', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                Llevando {breakPoint.cantidad} unidades
                            </div>
                            <div style={{ fontWeight: '800', color: THEME.COLORS.YELLOW, textShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>
                                <PriceTag price={breakPoint.precio} size="2.5rem" color={THEME.COLORS.YELLOW} showCu={true} />
                            </div>
                        </div>
                    ))}
                </div>
            </>
        );
    }

    // --- CAJA CERRADA LOGIC ---
    if (cajacerrada && cajacerrada > 1) {
        const totalCaja = cajacerrada * parseFloat(precio);
        content = (
            <>
                {content}
                <div style={{
                    marginTop: '1.5rem',
                    borderTop: '2px dashed rgba(255,255,255,0.3)',
                    paddingTop: '1rem',
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center'
                }}>
                    <div style={{
                        color: THEME.COLORS.YELLOW,
                        fontWeight: 'bold',
                        textTransform: 'uppercase',
                        fontSize: '1rem',
                        marginBottom: '0.5rem',
                        background: 'rgba(251, 191, 36, 0.2)',
                        padding: '0.2rem 1rem',
                        borderRadius: '50px'
                    }}>
                        Este producto solo se vende en caja cerrada
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: '600' }}>
                        {cajacerrada} unidades &rarr; <PriceTag price={totalCaja} size="2rem" color="white" />
                    </div>
                </div>
            </>
        );
    }

    return (
        <div style={{
            background: THEME.BACKGROUNDS.PANEL_DARK,
            backdropFilter: 'blur(5px)',
            borderRadius: '15px', padding: '2rem',
            textAlign: 'center',
            width: '600px', height: '520px',
            display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
            border: `3px solid ${THEME.COLORS.RED}`,
            color: 'white',
            textShadow: '0 2px 4px rgba(0,0,0,0.8)',
            boxSizing: 'border-box'
        }}>
            {content}
        </div>
    );
};

export default ProductDisplay;
