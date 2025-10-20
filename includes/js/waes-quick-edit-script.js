jQuery(document).ready(function($) {
	var searchDelay;

    // Disabling the autocomplete in the sku field
    $('input[name="_sku"]').attr( 'autocomplete', 'off' );

    // Adding the span Field to show messages
    var spanTag = $('input[name="_sku"]').closest('span');
    spanTag.append('<img id="sku-loading" width="16" height="16" src="{image}" style="display: none;" />'.replace('{image}', waesParams.gifLoading));
    spanTag.append('<span id="sku-message" style="display: none;"></span><br>');
    spanTag.append('<div id="sku-list" style="display: none;"></div>');
    $('#sku-list')
        .append('<p>{reference}:</p>'.replace('{reference}', objectL10n.reference))
        .append('<ul id="list-ul"></ul>');

    /**
     * Fill the SKU list with matching results
     */
    function fillList(sku_list) {
        $('#list-ul').html('');
        sku_list.forEach(function(entry) {
            $('#list-ul').append('<li>&#x2713; ' + entry + '</li>');
        });
        $('#sku-list').show();
    }

    /**
     * Show error message to user
     */
    function showError(message) {
        var spanMessage = $('#sku-message');
        spanMessage.removeClass('success');
        spanMessage.addClass('error');
        spanMessage.html('<strong>' + message + '</strong>');
        $('#sku-loading').hide();
        spanMessage.show();
    }

    /**
     * AJAX function to search for existing SKU
     */
    function ajaxSearchSku() {
        var spanMessage = $('#sku-message');

        // Show the loading image
        $('#sku-loading').show();

        var data = {
	        action: 'waes_load_sku',
	        postID: $('#post_ID').val(),
	        newSKU: $('input[name="_sku"]').val(),
	        security: waesParams.nonce
	    };

        $.ajax({
            type: 'POST',
            url: waesParams.ajaxurl,
            data: data,
            dataType: 'json',
            success: function(response) {
                // Handle wp_send_json_success response
                if (response.success === true && response.data) {
                    var data = response.data;

                    if (data.sku_list && data.sku_list.length > 0) {
                        fillList(data.sku_list);
                    }

                    if (data.valid === true) {
                        spanMessage.addClass('success');
                        spanMessage.removeClass('error');
                    }
                    else {
                        spanMessage.removeClass('success');
                        spanMessage.addClass('error');
                    }
                    spanMessage.html('<strong>' + data.message + '</strong>');
                    // Hide the loading image and display the message
                    $('#sku-loading').hide();
                    spanMessage.show();
                }
                // Handle wp_send_json_error response
                else if (response.success === false && response.data) {
                    showError(response.data.message || 'Erro desconhecido');
                }
            },
            error: function(xhr, status, error) {
                console.error('AJAX error:', error);
                showError('Erro ao verificar o SKU. Por favor, tente novamente.');
            }
        });
    }

    /**
     * Bind event listeners to SKU field
     */
    $('input[name="_sku"]').bind("paste keyup", function() {
        $('#sku-message').hide();
        $('#sku-list').hide();

        if ($(this).val().length > 2) {
            // If still waiting cancel
            if (searchDelay) {
                window.clearTimeout(searchDelay);
                delete searchDelay;
            }

            // Start the search after 300 milliseconds
            searchDelay = window.setTimeout(function() {
    		    // Call the Search
    	    	ajaxSearchSku();
            }, 300);
        }
    });
});