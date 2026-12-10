import NextTopLoader from 'nextjs-toploader';
import React from 'react';
const NextNProgressClient = () => {
    return (
        <NextTopLoader
            color={"#2251dd"}
            initialPosition={0.08}
            crawlSpeed={200}
            height={3}
            crawl={true}
            showSpinner={true}
            easing="ease"
            speed={200}
            shadow={"0 0 10px #2299DD,0 0 5px #2299DD"}
            template='<div class="bar" role="bar"><div class="peg"></div></div><div class="spinner" role="spinner"><div class="spinner-icon"></div></div>'
            zIndex={1000000}
            showAtBottom={false}
        />
    );
}
export default NextNProgressClient;
