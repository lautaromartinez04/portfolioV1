import React from 'react';
import { THEME } from '../../config/theme';

const PriceTag = ({ price, size = '3rem', color = THEME.COLORS.RED, showCu = false }) => {
    const val = Number(price);
    if (isNaN(val)) return null;
    const [int, dec] = val.toFixed(2).split('.');
    const intFmt = int.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

    return (
        <div style={{
            fontFamily: THEME.FONTS.PRICE,
            color: color,
            fontSize: size,
            lineHeight: '1',
            display: 'inline-flex',
            alignItems: 'flex-start'
        }}>
            <span>${intFmt}</span>
            <span style={{ fontSize: '0.5em', marginTop: '0.1em' }}>{dec}</span>
            {showCu && (
                <span style={{
                    fontSize: '0.6em',
                    color: 'white',
                    fontWeight: 'bold',
                    alignSelf: 'center',
                    marginLeft: '0.3em',
                    marginTop: '0.2em'
                }}>
                    c/u
                </span>
            )}
        </div>
    );
};

export default PriceTag;
